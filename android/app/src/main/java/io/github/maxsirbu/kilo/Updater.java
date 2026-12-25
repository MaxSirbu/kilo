package io.github.maxsirbu.kilo;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.os.SystemClock;
import android.util.Log;
import androidx.core.content.pm.PackageInfoCompat;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Takes new versions from the releases on GitHub. Each release has two files: the app, and
 * latest.json which says what version it is (tools/android.mjs writes it). Android itself refuses an
 * update that is not signed with the key of the installed app.
 */
final class Updater {

    static final String TAG = "KiloUpdater";
    /** Someone who only looked at a message comes back sooner than this. */
    private static final long AWAY = 10 * 60_000;
    private static final String WORKOUT = "workout";

    private static volatile boolean visible = false;
    private static volatile long hiddenAt = -AWAY;

    record Latest(String version, int code, long size, String sha256) {}

    private Updater() {}

    static void setVisible(boolean now) {
        if (visible && !now) hiddenAt = SystemClock.elapsedRealtime();
        visible = now;
    }

    static boolean isVisible() {
        return visible;
    }

    private static SharedPreferences notes(Context context) {
        return context.getSharedPreferences("updates", Context.MODE_PRIVATE);
    }

    /** Written on the phone, because the search in the background can start without the pages. */
    static void setWorkout(Context context, boolean now) {
        notes(context).edit().putBoolean(WORKOUT, now).commit();
    }

    /** Installing closes the app and cancels its alarms, and with them the rest between two sets. */
    static boolean isInWorkout(Context context) {
        return notes(context).getBoolean(WORKOUT, false);
    }

    static boolean isInUse() {
        return visible || SystemClock.elapsedRealtime() - hiddenAt < AWAY;
    }

    static boolean canInstallQuietly(Context context) {
        return (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && context.getPackageManager().canRequestPackageInstalls()
        );
    }

    /** Returns null when this is the newest version. */
    static Latest find() throws IOException, JSONException {
        HttpURLConnection connection = open("latest.json");
        try {
            int status = connection.getResponseCode();
            if (status == 404) return null;
            if (status != 200) throw new IOException("GitHub answered " + status);
            ByteArrayOutputStream text = new ByteArrayOutputStream();
            try (InputStream in = connection.getInputStream()) {
                byte[] buffer = new byte[4096];
                int read;
                while (text.size() < 65_536 && (read = in.read(buffer)) > 0) text.write(buffer, 0, read);
            }
            JSONObject latest = new JSONObject(new String(text.toByteArray(), StandardCharsets.UTF_8));
            int code = latest.getInt("code");
            if (code <= BuildConfig.VERSION_CODE) return null;
            String version = latest.getString("version");
            String sha256 = latest.getString("sha256");
            // Both become names of files.
            if (!version.matches("[0-9.]{1,20}") || !sha256.matches("[0-9a-f]{64}")) {
                throw new IOException("latest.json is not as expected");
            }
            return new Latest(version, code, latest.getLong("size"), sha256);
        } finally {
            connection.disconnect();
        }
    }

    /** Downloads the app, unless that was already done. */
    static synchronized File download(Context context, Latest latest) throws IOException {
        File folder = folder(context);
        // Named after its content, so a release that was corrected is downloaded again.
        File file = new File(folder, latest.sha256() + ".apk");
        clean(folder, file);
        if (!file.exists()) download(folder, file, latest);

        // A release with the wrong file attached would otherwise be tried again and again.
        PackageInfo info = context.getPackageManager().getPackageArchiveInfo(file.getPath(), 0);
        if (
            info == null ||
            !context.getPackageName().equals(info.packageName) ||
            PackageInfoCompat.getLongVersionCode(info) != latest.code()
        ) {
            throw new IOException("The release does not contain the version it announces");
        }
        return file;
    }

    private static File folder(Context context) {
        return new File(context.getCacheDir(), "updates");
    }

    static void clean(Context context) {
        clean(folder(context), null);
    }

    private static void clean(File folder, File keep) {
        File[] files = folder.listFiles();
        if (files == null) return;
        for (File file : files) {
            if (!file.equals(keep) && !file.delete()) Log.w(TAG, "Could not delete " + file);
        }
    }

    private static HttpURLConnection open(String file) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(BuildConfig.UPDATES + file).openConnection();
        connection.setConnectTimeout(15_000);
        connection.setReadTimeout(30_000);
        connection.setUseCaches(false);
        // Otherwise Android sends the model of the phone.
        connection.setRequestProperty("User-Agent", "Kilo/" + BuildConfig.VERSION_NAME);
        return connection;
    }

    private static void download(File folder, File file, Latest latest) throws IOException {
        Files.createDirectories(folder.toPath());
        File part = new File(folder, file.getName() + ".part");
        HttpURLConnection connection = open("kilo-" + latest.version() + ".apk");
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            try (
                InputStream in = new DigestInputStream(new BufferedInputStream(connection.getInputStream()), digest);
                OutputStream out = Files.newOutputStream(part.toPath())
            ) {
                byte[] buffer = new byte[65_536];
                long total = 0;
                int read;
                while ((read = in.read(buffer)) > 0) {
                    total += read;
                    if (total > latest.size()) throw new IOException("The file is longer than announced");
                    out.write(buffer, 0, read);
                }
            }
            StringBuilder hash = new StringBuilder();
            for (byte value : digest.digest()) hash.append(String.format("%02x", value));
            if (!hash.toString().equals(latest.sha256())) throw new IOException("The file is damaged");
            if (!part.renameTo(file)) throw new IOException("The file could not be saved");
        } catch (NoSuchAlgorithmException problem) {
            throw new IOException(problem);
        } finally {
            connection.disconnect();
        }
    }

    /**
     * Gives the file to Android. What happens next arrives in {@link UpdateReceiver}. Returns false if
     * a workout began in the meantime, or, in the background, if the app was opened.
     */
    static synchronized boolean install(Context context, File file, boolean inBackground) throws IOException {
        PackageInstaller installer = context.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo old : installer.getMySessions()) installer.abandonSession(old.getSessionId());

        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
            PackageInstaller.SessionParams.MODE_FULL_INSTALL
        );
        params.setAppPackageName(context.getPackageName());
        params.setSize(file.length());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            flags |= PendingIntent.FLAG_MUTABLE;
        }
        int id = installer.createSession(params);
        try (PackageInstaller.Session session = installer.openSession(id)) {
            try (OutputStream out = session.openWrite("kilo.apk", 0, file.length())) {
                Files.copy(file.toPath(), out);
                session.fsync(out);
            }
            if (isInWorkout(context) || (inBackground && isInUse())) {
                session.abandon();
                return false;
            }
            Intent answer = new Intent(context, UpdateReceiver.class).setAction(UpdateReceiver.INSTALL_STATUS);
            session.commit(PendingIntent.getBroadcast(context, id, answer, flags).getIntentSender());
            return true;
        }
    }
}
