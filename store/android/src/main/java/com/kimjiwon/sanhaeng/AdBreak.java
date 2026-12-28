package com.kimjiwon.sanhaeng;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import androidx.annotation.NonNull;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.interstitial.*;
import com.google.android.gms.ads.rewarded.*;

/** Google ads for the app. When they may appear is decided by the game (js/ads.js). Child-directed, rating G, no advertising id. */
final class AdBreak {
    interface Page { void answer(String kind, String result); }
    private static final long RETRY = 60_000, OLD = 55 * 60_000; // a loaded ad expires after an hour
    private final Activity activity;
    private final Page page;
    private final Handler later = new Handler(Looper.getMainLooper());
    private volatile InterstitialAd between;
    private volatile RewardedAd rewarded;
    private volatile long betweenAt, rewardedAt;
    private boolean started, closed, earned, loadingBetween, loadingRewarded;

    AdBreak(Activity activity, Page page) {
        this.activity = activity;
        this.page = page;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
            .setTagForChildDirectedTreatment(RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)
            .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
        new Thread(() -> MobileAds.initialize(activity.getApplicationContext(), s -> activity.runOnUiThread(() -> { started = true; check(); }))).start();
    }

    @JavascriptInterface public boolean ready(String kind) {
        long now = System.currentTimeMillis();
        return "rewarded".equals(kind) ? rewarded != null && now - rewardedAt < OLD : between != null && now - betweenAt < OLD;
    }
    @JavascriptInterface public void show(String kind) {
        activity.runOnUiThread(() -> { if ("rewarded".equals(kind)) showRewarded(); else showBetween(); });
    }

    /** Also called when the game comes back: an ad that grew old meanwhile is replaced. */
    void check() {
        if (!started || closed) return;
        if (!ready("interstitial")) loadBetween();
        if (!ready("rewarded")) loadRewarded();
    }
    void close() { closed = true; later.removeCallbacksAndMessages(null); }

    private void loadBetween() {
        if (closed || loadingBetween) return;
        loadingBetween = true;
        between = null;
        InterstitialAd.load(activity, activity.getString(R.string.ad_interstitial), new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull InterstitialAd ad) { loadingBetween = false; betweenAt = System.currentTimeMillis(); between = ad; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { loadingBetween = false; later.postDelayed(AdBreak.this::loadBetween, RETRY); }
        });
    }
    private void loadRewarded() {
        if (closed || loadingRewarded) return;
        loadingRewarded = true;
        rewarded = null;
        RewardedAd.load(activity, activity.getString(R.string.ad_rewarded), new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { loadingRewarded = false; rewardedAt = System.currentTimeMillis(); rewarded = ad; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { loadingRewarded = false; later.postDelayed(AdBreak.this::loadRewarded, RETRY); }
        });
    }

    private void showBetween() {
        InterstitialAd ad = between;
        if (ad == null) { page.answer("interstitial", "failed"); return; }
        between = null;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { page.answer("interstitial", "shown"); loadBetween(); }
            @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { page.answer("interstitial", "failed"); loadBetween(); }
        });
        ad.show(activity);
    }
    private void showRewarded() {
        RewardedAd ad = rewarded;
        if (ad == null) { page.answer("rewarded", "failed"); return; }
        rewarded = null;
        earned = false;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { page.answer("rewarded", earned ? "earned" : "skipped"); loadRewarded(); }
            @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { page.answer("rewarded", "failed"); loadRewarded(); }
        });
        ad.show(activity, item -> earned = true);
    }
}
