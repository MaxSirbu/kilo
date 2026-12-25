package io.github.maxsirbu.kilo;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

/** The rest between two sets: a countdown in the notifications and an alarm at its end. */
final class Rest {

    static final String NEXT = "next";
    static final String SOUND = "sound";

    private static final String RUNNING = "rest";
    private static final String OVER = "rest-over";
    private static final String OVER_SILENT = "rest-over-silent";
    private static final int RUNNING_ID = 1;
    private static final int OVER_ID = 2;
    private static final long[] BUZZ = { 0, 250, 150, 250 };

    private Rest() {}

    static void start(Context context, long until, String next, boolean sound) {
        makeChannels(context);
        NotificationManagerCompat.from(context).cancel(OVER_ID);
        PendingIntent ring = ring(context, next, sound);
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT < 31 || alarms.canScheduleExactAlarms()) {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, until, ring);
        } else {
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, until, ring);
        }
        show(
            context,
            RUNNING_ID,
            message(context, RUNNING, R.string.rest_running, next)
                .setOngoing(true)
                .setSilent(true)
                .setWhen(until)
                .setShowWhen(true)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                // If the alarm never comes, the countdown does not go on below zero.
                .setTimeoutAfter(until - System.currentTimeMillis() + 2000)
        );
    }

    static void stop(Context context) {
        context.getSystemService(AlarmManager.class).cancel(ring(context, "", true));
        NotificationManagerCompat.from(context).cancel(RUNNING_ID);
        clearOver(context);
    }

    static void clearOver(Context context) {
        NotificationManagerCompat.from(context).cancel(OVER_ID);
    }

    static void over(Context context, String next, boolean sound) {
        NotificationManagerCompat.from(context).cancel(RUNNING_ID);
        if (MainActivity.visible) {
            // The screen already shows it, so a message over it would only cover the table.
            buzz(context, sound);
            return;
        }
        makeChannels(context);
        show(
            context,
            OVER_ID,
            message(context, sound ? OVER : OVER_SILENT, R.string.rest_over, next)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setDefaults(sound ? NotificationCompat.DEFAULT_SOUND : 0)
                .setVibrate(BUZZ)
                .setAutoCancel(true)
                .setTimeoutAfter(10 * 60 * 1000)
        );
    }

    private static void buzz(Context context, boolean sound) {
        AudioAttributes asMessage = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();
        Vibrator vibrator = context.getSystemService(Vibrator.class);
        if (vibrator != null) vibrator.vibrate(VibrationEffect.createWaveform(BUZZ, -1), asMessage);
        if (!sound) return;
        Ringtone tone = RingtoneManager.getRingtone(
            context.getApplicationContext(),
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        );
        if (tone == null) return;
        tone.setAudioAttributes(asMessage);
        tone.play();
    }

    private static NotificationCompat.Builder message(Context context, String channel, int title, String text) {
        Intent open = new Intent(context, MainActivity.class).setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        return new NotificationCompat.Builder(context, channel)
            .setSmallIcon(R.drawable.ic_stat_kilo)
            .setColor(context.getColor(R.color.brand))
            .setContentTitle(context.getString(title))
            .setContentText(text)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE));
    }

    private static void show(Context context, int id, NotificationCompat.Builder message) {
        boolean allowed =
            Build.VERSION.SDK_INT < 33 ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED;
        if (allowed) NotificationManagerCompat.from(context).notify(id, message.build());
    }

    private static PendingIntent ring(Context context, String next, boolean sound) {
        Intent intent = new Intent(context, RestReceiver.class).putExtra(NEXT, next).putExtra(SOUND, sound);
        return PendingIntent.getBroadcast(
            context,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static void makeChannels(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(
            new NotificationChannel(
                RUNNING,
                context.getString(R.string.channel_running),
                NotificationManager.IMPORTANCE_LOW
            )
        );
        for (String id : new String[] { OVER, OVER_SILENT }) {
            boolean silent = id.equals(OVER_SILENT);
            NotificationChannel channel = new NotificationChannel(
                id,
                context.getString(silent ? R.string.channel_over_silent : R.string.channel_over),
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.enableVibration(true);
            channel.setVibrationPattern(BUZZ);
            if (silent) channel.setSound(null, null);
            manager.createNotificationChannel(channel);
        }
    }
}
