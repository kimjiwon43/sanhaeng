package com.kimjiwon43.sanhaeng2;

import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.google.android.play.core.appupdate.*;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

/**
 * Google Play's own full-screen "update available" page, once per launch when Play has a newer version.
 * The player can close it and climb on. Without Play or a connection nothing is shown.
 */
final class Update {
    private final ComponentActivity activity;
    private final AppUpdateManager play;
    private final ActivityResultLauncher<IntentSenderRequest> screen;
    private boolean ask;

    /** Create in onCreate. ask is false when Android only rebuilds a game that was already open. */
    Update(ComponentActivity activity, boolean ask) {
        this.activity = activity;
        this.ask = ask;
        play = AppUpdateManagerFactory.create(activity);
        screen = activity.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), r -> {});
    }

    /** Call in onResume. An update that was already accepted goes on; a new one is only offered at launch, never mid-climb. */
    void check() {
        boolean offer = ask;
        ask = false;
        play.getAppUpdateInfo().addOnSuccessListener(info -> {
            int state = info.updateAvailability();
            boolean show = state == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS
                || offer && state == UpdateAvailability.UPDATE_AVAILABLE && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE);
            if (show && !activity.isFinishing() && !activity.isDestroyed())
                play.startUpdateFlowForResult(info, screen, AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build());
        });
    }
}
