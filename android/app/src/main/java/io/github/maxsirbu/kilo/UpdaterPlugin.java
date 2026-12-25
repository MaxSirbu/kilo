package io.github.maxsirbu.kilo;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Lets the pages offer a new version, see src/screens/updates.ts. */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static WeakReference<UpdaterPlugin> open = new WeakReference<>(null);
    private final ExecutorService work = Executors.newSingleThreadExecutor();

    @Override
    public void load() {
        open = new WeakReference<>(this);
        UpdateJob.schedule(getContext());
    }

    @Override
    protected void handleOnStart() {
        Updater.setVisible(true);
    }

    @Override
    protected void handleOnStop() {
        Updater.setVisible(false);
    }

    @Override
    protected void handleOnDestroy() {
        work.shutdown();
    }

    static void report(String event) {
        UpdaterPlugin plugin = open.get();
        if (plugin != null) plugin.notifyListeners(event, new JSObject());
    }

    @PluginMethod
    public void workout(PluginCall call) {
        Updater.setWorkout(getContext(), Boolean.TRUE.equals(call.getBoolean("active", false)));
        call.resolve();
    }

    /** Answers with the name of the new version, if there is one. It does not download it. */
    @PluginMethod
    public void check(PluginCall call) {
        work.execute(() -> {
            try {
                Updater.Latest latest = BuildConfig.DEBUG ? null : Updater.find();
                JSObject answer = new JSObject();
                answer.put("version", latest == null ? JSObject.NULL : latest.version());
                answer.put("allowed", isAllowed());
                call.resolve(answer);
            } catch (Exception problem) {
                call.reject(problem.getMessage(), problem);
            }
        });
    }

    private boolean isAllowed() {
        return getContext().getPackageManager().canRequestPackageInstalls();
    }

    /**
     * Opens the settings where installing is allowed. Android would ask for that too, but it cancels
     * the installation when the person goes to the settings.
     */
    @PluginMethod
    public void allow(PluginCall call) {
        Uri app = Uri.parse("package:" + getContext().getPackageName());
        startActivityForResult(call, new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, app), "afterSettings");
    }

    @ActivityCallback
    private void afterSettings(PluginCall call, ActivityResult result) {
        if (call != null) call.resolve(new JSObject().put("allowed", isAllowed()));
    }

    /** Downloads the new version and gives it to Android, which closes the app when it is ready. */
    @PluginMethod
    public void install(PluginCall call) {
        work.execute(() -> {
            try {
                Updater.Latest latest = Updater.find();
                boolean started =
                    latest != null &&
                    Updater.install(getContext(), Updater.download(getContext(), latest), false);
                call.resolve(new JSObject().put("started", started));
            } catch (Exception problem) {
                call.reject(problem.getMessage(), problem);
            }
        });
    }
}
