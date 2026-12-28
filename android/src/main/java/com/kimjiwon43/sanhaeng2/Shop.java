package com.kimjiwon43.sanhaeng2;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import com.gaa.sdk.iap.*;
import com.gaa.sdk.iap.PurchaseClient.ProductType;
import com.gaa.sdk.iap.PurchaseClient.ResponseCode;
import java.util.Collections;
import java.util.List;
import org.json.JSONObject;

/** The one-time "full_pass" purchase in the ONE store edition. ONE store is the judge; the last answer is kept so the pass works offline. */
final class Shop implements PurchasesUpdatedListener {
    interface Page { void tell(String json); }
    static final String PASS = "full_pass";
    private final Activity activity;
    private final Page page;
    private final SharedPreferences memory;
    private final PurchaseClient client;
    private volatile String price;
    private ProductDetail product;
    private boolean connecting;
    private Runnable waiting;

    Shop(Activity activity, Page page) {
        this.activity = activity;
        this.page = page;
        memory = activity.getSharedPreferences("shop", Context.MODE_PRIVATE);
        price = memory.getString("price", "");
        client = PurchaseClient.newBuilder(activity).setListener(this).build();
    }

    @JavascriptInterface public String state() { return json(""); }
    @JavascriptInterface public void buy() { activity.runOnUiThread(() -> connect(this::launch, true)); }
    @JavascriptInterface public void restore() { activity.runOnUiThread(() -> connect(() -> refresh(true), true)); }

    /** On start and on every return to the game: a purchase may have been refunded meanwhile. Never opens a store screen by itself. */
    void check() { connect(() -> { refresh(false); load(null, false); }, false); }
    void close() { client.endConnection(); }

    private String json(String note) {
        try {
            return new JSONObject().put("owned", memory.getBoolean("owned", false)).put("price", price).put("note", note).toString();
        } catch (org.json.JSONException e) { return "{}"; }
    }
    private void tell(String note) { String s = json(note); activity.runOnUiThread(() -> page.tell(s)); }

    private void connect(Runnable then, boolean asked) {
        if (client.isReady()) { then.run(); return; }
        if (asked) waiting = then; // a tap while the first connection is still opening is answered when it opens
        if (connecting) return;
        connecting = true;
        client.startConnection(new PurchaseClientStateListener() {
            @Override public void onSetupFinished(IapResult r) {
                activity.runOnUiThread(() -> {
                    connecting = false;
                    Runnable tapped = waiting;
                    waiting = null;
                    if (!r.isSuccess()) { if (tapped != null) solve(r, tapped); return; }
                    if (!asked) then.run();
                    if (tapped != null) tapped.run();
                });
            }
            @Override public void onServiceDisconnected() { activity.runOnUiThread(() -> {
                connecting = false;
                if (waiting != null) { waiting = null; tell("offline"); }
            }); }
        });
    }

    /** The player asked for something ONE store cannot do yet: install or update it, or sign in, then go on once. */
    private void solve(IapResult r, Runnable then) {
        IapResultListener done = x -> activity.runOnUiThread(() -> {
            if (!x.isSuccess()) { tell(x.getResponseCode() == ResponseCode.RESULT_USER_CANCELED ? "" : "failed"); return; }
            if (client.isReady()) then.run(); else connect(then, true);
        });
        if (r.getResponseCode() == ResponseCode.RESULT_NEED_UPDATE) client.launchUpdateOrInstallFlow(activity, done);
        else if (r.getResponseCode() == ResponseCode.RESULT_NEED_LOGIN) client.launchLoginFlowAsync(activity, done);
        else tell("offline");
    }

    private void refresh(boolean asked) {
        client.queryPurchasesAsync(ProductType.INAPP, (r, list) -> activity.runOnUiThread(() -> {
            if (!r.isSuccess()) { if (asked) solve(r, () -> refresh(true)); return; }
            boolean owned = false;
            if (list != null) for (PurchaseData p : list)
                if (PASS.equals(p.getProductId()) && p.getPurchaseState() == PurchaseData.PurchaseState.PURCHASED) { owned = true; confirm(p); }
            memory.edit().putBoolean("owned", owned).apply();
            tell(owned || !asked ? "" : "none");
        }));
    }

    private void load(Runnable then, boolean asked) {
        client.queryProductDetailsAsync(ProductDetailsParams.newBuilder().setProductIdList(Collections.singletonList(PASS))
            .setProductType(ProductType.INAPP).build(), (r, list) -> activity.runOnUiThread(() -> {
            if (!r.isSuccess()) { if (asked) solve(r, () -> load(then, true)); return; }
            if (list == null || list.isEmpty()) { if (asked) tell("offline"); return; }
            product = list.get(0);
            price = won(product);
            memory.edit().putString("price", price).apply();
            if (then != null) then.run(); else tell("");
        }));
    }
    private static String won(ProductDetail p) {
        try {
            java.text.NumberFormat f = java.text.NumberFormat.getCurrencyInstance(java.util.Locale.KOREA);
            f.setCurrency(java.util.Currency.getInstance(p.getPriceCurrencyCode()));
            return f.format(Long.parseLong(p.getPriceAmountMicros()) / 1_000_000d);
        } catch (RuntimeException e) { return p.getPrice() == null ? "" : p.getPrice(); }
    }

    private void launch() {
        if (product == null) { load(this::launch, true); return; }
        IapResult r = client.launchPurchaseFlow(activity, PurchaseFlowParams.newBuilder().setProductId(PASS).setProductType(ProductType.INAPP).build());
        if (!r.isSuccess()) answer(r);
    }

    @Override public void onPurchasesUpdated(IapResult r, List<PurchaseData> list) { activity.runOnUiThread(() -> answer(r)); }
    private void answer(IapResult r) {
        int code = r.getResponseCode();
        if (r.isSuccess() || code == ResponseCode.RESULT_ITEM_ALREADY_OWNED) refresh(true);
        else if (code == ResponseCode.RESULT_USER_CANCELED) tell("");
        else if (code == ResponseCode.RESULT_NEED_UPDATE || code == ResponseCode.RESULT_NEED_LOGIN) solve(r, this::launch);
        else tell("failed");
    }

    /** ONE store refunds a purchase that is not acknowledged within three days. */
    private void confirm(PurchaseData p) {
        if (!p.isAcknowledged()) client.acknowledgeAsync(AcknowledgeParams.newBuilder().setPurchaseData(p).build(), (r, d) -> { });
    }
}
