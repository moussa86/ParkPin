package com.parkpin.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MapChooserPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
