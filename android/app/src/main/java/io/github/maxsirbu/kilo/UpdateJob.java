package io.github.maxsirbu.kilo;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.util.Log;
import java.io.File;
import java.io.IOException;
import org.json.JSONException;

/** Looks for a new version twice a day on Wi-Fi, also when the app is not opened. */
public class UpdateJob extends JobService {

    private static final int ID = 7001;
    private static final long EVERY = 12 * 3_600_000;

    static void schedule(Context context) {
        // The test app has another name, so no release fits over it.
        if (BuildConfig.DEBUG) return;
        JobScheduler scheduler = context.getSystemService(JobScheduler.class);
        // Scheduling again would start the 12 hours from the beginning at every opening.
        if (scheduler.getPendingJob(ID) != null) return;
        scheduler.schedule(
            new JobInfo.Builder(ID, new ComponentName(context, UpdateJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
                .setPeriodic(EVERY)
                .setPersisted(true)
                .build()
        );
    }

    @Override
    public boolean onStartJob(JobParameters params) {
        new Thread(() -> jobFinished(params, !update())).start();
        return true;
    }

    /** Returns false if it should be tried again soon. */
    private boolean update() {
        try {
            // Without this permission Android asks a question, and that has to wait for the open app.
            if (!Updater.canInstallQuietly(this)) return true;
            Updater.Latest latest = Updater.find();
            if (latest == null) return true;
            File file = Updater.download(this, latest);
            return Updater.install(this, file, true);
        } catch (IOException | JSONException | RuntimeException problem) {
            Log.w(Updater.TAG, "Could not update", problem);
            return false;
        }
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }
}
