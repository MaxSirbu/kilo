package io.github.maxsirbu.kilo;

import android.Manifest;
import android.os.Build;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** The rest timer as the pages see it, in src/native/phone.ts. */
@CapacitorPlugin(
    name = "Rest",
    permissions = @Permission(alias = "notifications", strings = Manifest.permission.POST_NOTIFICATIONS)
)
public class RestPlugin extends Plugin {

    @PluginMethod
    public void allowed(PluginCall call) {
        call.resolve(
            new JSObject().put("allowed", NotificationManagerCompat.from(getContext()).areNotificationsEnabled())
        );
    }

    /** Asks once. Whoever said no is not asked again at every rest. */
    @PluginMethod
    public void ask(PluginCall call) {
        boolean never = getPermissionState("notifications") == PermissionState.PROMPT;
        if (Build.VERSION.SDK_INT >= 33 && never) {
            requestPermissionForAlias("notifications", call, "asked");
        } else {
            allowed(call);
        }
    }

    @PermissionCallback
    private void asked(PluginCall call) {
        allowed(call);
    }

    @PluginMethod
    public void start(PluginCall call) {
        long until = call.getData().optLong("until");
        if (until > System.currentTimeMillis()) {
            Rest.start(
                getContext(),
                until,
                call.getString("next", ""),
                call.getBoolean("sound", true),
                call.getString("language", "en")
            );
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Rest.stop(getContext());
        call.resolve();
    }
}
