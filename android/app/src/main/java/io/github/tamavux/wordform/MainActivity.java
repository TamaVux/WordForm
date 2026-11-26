package io.github.tamavux.wordform;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PrintPlugin.class); // our own plugin: Android print screen
        super.onCreate(savedInstanceState);
    }
}
