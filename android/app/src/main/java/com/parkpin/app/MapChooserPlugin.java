package com.parkpin.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "MapChooser")
public class MapChooserPlugin extends Plugin {

    @PluginMethod
    public void openMap(PluginCall call) {
        Double lat = call.getDouble("lat");
        Double lng = call.getDouble("lng");
        String label = call.getString("label", "My Parked Car");

        if (lat == null || lng == null) {
            call.reject("Missing coordinates");
            return;
        }

        String uriString = "geo:" + lat + "," + lng + "?q=" + lat + "," + lng + "(" + Uri.encode(label) + ")";
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(uriString));
        Intent chooser = Intent.createChooser(intent, "Find my car with...");

        try {
            getActivity().startActivity(chooser);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("No mapping app installed", e);
        }
    }
}
