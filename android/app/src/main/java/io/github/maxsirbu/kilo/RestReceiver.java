package io.github.maxsirbu.kilo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Woken by the phone when a rest ends, also with the screen off or the app closed. */
public class RestReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        Rest.over(context, intent.getStringExtra(Rest.NEXT), intent.getBooleanExtra(Rest.SOUND, true));
    }
}
