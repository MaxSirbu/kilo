package io.github.maxsirbu.kilo;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** True while the person looks at the app. */
    static boolean visible;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(RestPlugin.class);
        registerPlugin(FilesPlugin.class);
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Until the page is drawn the screen has its color, in the dark too.
        getBridge().getWebView().setBackgroundColor(getColor(R.color.ground));
    }

    @Override
    public void onResume() {
        super.onResume();
        visible = true;
        Rest.clearOver(this);
    }

    @Override
    public void onPause() {
        visible = false;
        super.onPause();
    }
}
