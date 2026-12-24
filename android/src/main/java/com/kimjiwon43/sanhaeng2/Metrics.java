package com.kimjiwon43.sanhaeng2;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.util.Log;
import android.webkit.JavascriptInterface;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Posts the page's anonymous play statistics (metrics.js) to one fixed address: the page itself has no network access. */
final class Metrics {
    interface Page { void answer(int id, int status); }
    private static final String TO = "https://eu.i.posthog.com/batch/";
    private final ExecutorService line = Executors.newSingleThreadExecutor();
    private final boolean testing;
    private final Page page;

    Metrics(Context context, Page page) {
        testing = (context.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        this.page = page;
    }

    @JavascriptInterface public void send(int id, String body) {
        if (body == null || body.length() > 200_000) { page.answer(id, 413); return; }
        // Debug builds only write to the log, so testing never shows up in the charts.
        if (testing) { Log.d("Metrics", body); page.answer(id, 200); return; }
        try { line.execute(() -> page.answer(id, post(body))); } catch (RuntimeException closed) { page.answer(id, 0); }
    }

    private static int post(String body) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(TO).openConnection();
            c.setConnectTimeout(10_000);
            c.setReadTimeout(10_000);
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            c.setRequestProperty("User-Agent", "Sanhaeng2"); // the default one names the phone model
            try (OutputStream out = c.getOutputStream()) { out.write(body.getBytes(StandardCharsets.UTF_8)); }
            return c.getResponseCode();
        } catch (Exception offline) {
            return 0;
        } finally { if (c != null) c.disconnect(); }
    }

    void close() { line.shutdown(); }
}
