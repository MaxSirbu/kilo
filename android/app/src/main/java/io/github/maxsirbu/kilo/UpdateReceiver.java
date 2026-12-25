package io.github.maxsirbu.kilo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.util.Log;
import androidx.core.content.IntentCompat;

/** Hears from Android how an installation goes, and when the app was replaced with a new version. */
public class UpdateReceiver extends BroadcastReceiver {

    static final String INSTALL_STATUS = "io.github.maxsirbu.kilo.INSTALL_STATUS";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            Updater.clean(context);
            UpdateJob.schedule(context);
            return;
        }
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent question = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_INTENT, Intent.class);
            // In the background nobody would see it. The open app offers the update again.
            if (question != null && Updater.isVisible()) {
                context.startActivity(question.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            }
        } else if (status != PackageInstaller.STATUS_SUCCESS) {
            Log.w(Updater.TAG, status + " " + intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            // Said no to the question, so there is nothing to explain.
            UpdaterPlugin.report(status == PackageInstaller.STATUS_FAILURE_ABORTED ? "refused" : "failed");
        }
    }
}
