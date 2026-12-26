package com.kimjiwon43.sanhaeng2;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import androidx.annotation.NonNull;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;

/** Google rewarded ads, always started by the player. Nothing is requested before the consent choice, and an ad is only offered once it has loaded. */
final class AdBreak {
    interface Page { void answer(String kind, String result); }
    private static final long RETRY = 60_000, OLD = 55 * 60_000; // a loaded ad expires after an hour
    private final Activity activity;
    private final Page page;
    private final Handler later = new Handler(Looper.getMainLooper());
    private final ConsentInformation consent;
    private volatile RewardedAd rewarded;
    private volatile long rewardedAt;
    private volatile boolean privacyNeeded;
    private boolean started, closed, earned, loadingRewarded;

    AdBreak(Activity activity, Page page) {
        this.activity = activity;
        this.page = page;
        consent = UserMessagingPlatform.getConsentInformation(activity);
        consent.requestConsentInfoUpdate(activity, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, e -> begin()), e -> begin());
        begin(); // an earlier choice is still valid
    }

    private void begin() {
        privacyNeeded = consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
        if (started || closed || !consent.canRequestAds()) return;
        started = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
            .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
        new Thread(() -> MobileAds.initialize(activity.getApplicationContext(), s -> activity.runOnUiThread(this::loadRewarded))).start();
    }

    @JavascriptInterface public boolean ready(String kind) {
        return "rewarded".equals(kind) && rewarded != null && System.currentTimeMillis() - rewardedAt < OLD;
    }
    @JavascriptInterface public boolean privacyNeeded() { return privacyNeeded; }
    @JavascriptInterface public void privacy() {
        activity.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(activity, e -> begin()));
    }
    @JavascriptInterface public void show(String kind) {
        activity.runOnUiThread(this::showRewarded);
    }

    /** Called when the game comes back: an ad that grew old meanwhile is replaced. */
    void check() {
        if (started && !ready("rewarded")) loadRewarded();
    }
    void close() { closed = true; later.removeCallbacksAndMessages(null); }

    private void loadRewarded() {
        if (closed || loadingRewarded) return;
        loadingRewarded = true;
        rewarded = null;
        RewardedAd.load(activity, activity.getString(R.string.ad_rewarded), new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { loadingRewarded = false; rewardedAt = System.currentTimeMillis(); rewarded = ad; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { loadingRewarded = false; later.postDelayed(AdBreak.this::loadRewarded, RETRY); }
        });
    }

    private void showRewarded() {
        RewardedAd ad = rewarded;
        if (ad == null) { page.answer("rewarded", "none"); return; }
        rewarded = null;
        earned = false;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { page.answer("rewarded", earned ? "paid" : "skipped"); loadRewarded(); }
            @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { page.answer("rewarded", "failed"); loadRewarded(); }
        });
        ad.show(activity, item -> earned = true);
    }
}
