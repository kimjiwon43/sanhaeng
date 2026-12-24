package com.kimjiwon43.sanhaeng2;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import com.google.firebase.analytics.FirebaseAnalytics;
import java.util.Iterator;
import org.json.JSONException;
import org.json.JSONObject;

/** Hands the page's anonymous play statistics (metrics.js) to Firebase: the page itself has no network access. */
final class Metrics {
    private final FirebaseAnalytics firebase;
    private final boolean testing;

    Metrics(Context context) {
        testing = (context.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        firebase = FirebaseAnalytics.getInstance(context);
    }

    /** The manifest keeps collection off until the page says the player allows it. Debug builds never collect. */
    @JavascriptInterface public void allow(boolean yes) {
        firebase.setAnalyticsCollectionEnabled(yes && !testing);
        if (!yes) firebase.resetAnalyticsData();
    }

    @JavascriptInterface public void log(String event, String props) {
        if (event == null || !event.matches("[a-z][a-z0-9_]{0,39}") || props == null || props.length() > 5_000) return;
        if (testing) { Log.d("Metrics", event + " " + props); return; }
        try { firebase.logEvent(event, bundle(new JSONObject(props))); } catch (JSONException broken) { /* a lost event is fine */ }
    }

    private static Bundle bundle(JSONObject from) throws JSONException {
        Bundle to = new Bundle();
        for (Iterator<String> keys = from.keys(); keys.hasNext(); ) {
            String key = keys.next();
            Object value = from.get(key);
            if (value instanceof Integer || value instanceof Long) to.putLong(key, ((Number) value).longValue());
            else if (value instanceof Number) to.putDouble(key, ((Number) value).doubleValue());
            else to.putString(key, String.valueOf(value));
        }
        return to;
    }
}
