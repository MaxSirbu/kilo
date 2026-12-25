package io.github.maxsirbu.kilo;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;
import android.provider.DocumentsContract;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Saves a file where the person chooses: a folder of the phone, or a drive that has an app here. */
@CapacitorPlugin(name = "Files")
public class FilesPlugin extends Plugin {

    /**
     * The text waits in a file of the app while the person chooses. Capacitor keeps what a call was
     * given in the state of the window, and Android closes an app whose state is too big: a year of
     * notes is. From a file it can also be saved after Android has closed the app in the meantime.
     */
    private File waiting() {
        return new File(getContext().getCacheDir(), "to-save");
    }

    @PluginMethod
    public void save(PluginCall call) {
        try {
            Files.write(waiting().toPath(), call.getString("text", "").getBytes(StandardCharsets.UTF_8));
        } catch (IOException problem) {
            call.reject("The file could not be prepared", problem);
            return;
        }
        call.getData().remove("text");
        Intent choose = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("type", "application/octet-stream"))
            .putExtra(Intent.EXTRA_TITLE, call.getString("name", "kilo"));
        try {
            startActivityForResult(call, choose, "chosen");
        } catch (ActivityNotFoundException problem) {
            call.reject("No app can save files", problem);
        }
    }

    @ActivityCallback
    private void chosen(PluginCall call, ActivityResult result) {
        Uri place = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || place == null) {
            waiting().delete();
            if (call != null) call.resolve(new JSObject().put("saved", false));
            return;
        }
        execute(() -> {
            try {
                copyTo(place);
                if (call != null) call.resolve(new JSObject().put("saved", true));
            } catch (IOException | RuntimeException problem) {
                if (call != null) call.reject("The file was not written", new Exception(problem));
            }
        });
    }

    private void copyTo(Uri place) throws IOException {
        ContentResolver resolver = getContext().getContentResolver();
        try (OutputStream file = resolver.openOutputStream(place, "wt")) {
            if (file == null) throw new IOException("The file did not open");
            Files.copy(waiting().toPath(), file);
        } catch (IOException | RuntimeException problem) {
            // An empty file with a good name would pass for a copy.
            try {
                DocumentsContract.deleteDocument(resolver, place);
            } catch (IOException | RuntimeException ignored) {}
            throw problem;
        }
        waiting().delete();
    }
}
