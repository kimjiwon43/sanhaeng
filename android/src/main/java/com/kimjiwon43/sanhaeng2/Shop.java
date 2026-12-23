package com.kimjiwon43.sanhaeng2;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import com.android.billingclient.api.*;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import java.util.Collections;
import java.util.List;
import org.json.JSONObject;

/** The one-time "full_pass" purchase. Google Play is the judge; the last answer is kept so the pass works offline. */
final class Shop implements PurchasesUpdatedListener {
    interface Page { void tell(String json); }
    static final String PASS = "full_pass";
    private final Activity activity;
    private final Page page;
    private final SharedPreferences memory;
    private final BillingClient client;
    private volatile String price;
    private ProductDetails product;
    private boolean connecting;
    private Runnable waiting;

    Shop(Activity activity, Page page) {
        this.activity = activity;
        this.page = page;
        memory = activity.getSharedPreferences("shop", Context.MODE_PRIVATE);
        price = memory.getString("price", "");
        client = BillingClient.newBuilder(activity).setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection().build();
    }

    @JavascriptInterface public String state() { return json(""); }
    @JavascriptInterface public void buy() { activity.runOnUiThread(() -> connect(this::launch, true)); }
    @JavascriptInterface public void restore() { activity.runOnUiThread(() -> connect(() -> refresh(true), true)); }

    /** On start and on every return to the game: a purchase may have cleared, or been refunded, meanwhile. */
    void check() { connect(() -> { refresh(false); load(null); }, false); }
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
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                activity.runOnUiThread(() -> {
                    connecting = false;
                    Runnable tapped = waiting;
                    waiting = null;
                    if (r.getResponseCode() != BillingResponseCode.OK) { if (tapped != null) tell("offline"); return; }
                    if (!asked) then.run();
                    if (tapped != null) tapped.run();
                });
            }
            @Override public void onBillingServiceDisconnected() { activity.runOnUiThread(() -> {
                connecting = false;
                if (waiting != null) { waiting = null; tell("offline"); }
            }); }
        });
    }

    private void refresh(boolean asked) {
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (r, list) -> {
            if (r.getResponseCode() != BillingResponseCode.OK) { if (asked) tell("offline"); return; }
            boolean owned = false, pending = false;
            for (Purchase p : list) if (p.getProducts().contains(PASS)) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { owned = true; confirm(p); }
                else pending = true;
            }
            memory.edit().putBoolean("owned", owned).apply();
            tell(owned ? "" : pending ? "pending" : asked ? "none" : "");
        });
    }

    private void load(Runnable then) {
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
            QueryProductDetailsParams.Product.newBuilder().setProductId(PASS).setProductType(ProductType.INAPP).build())).build(), (r, found) -> {
            List<ProductDetails> list = found.getProductDetailsList();
            ProductDetails.OneTimePurchaseOfferDetails offer = list.isEmpty() ? null : list.get(0).getOneTimePurchaseOfferDetails();
            if (r.getResponseCode() != BillingResponseCode.OK || offer == null) { if (then != null) tell("offline"); return; }
            price = offer.getFormattedPrice();
            memory.edit().putString("price", price).apply();
            activity.runOnUiThread(() -> { product = list.get(0); if (then != null) then.run(); else tell(""); });
        });
    }

    private void launch() {
        if (product == null) { load(this::launch); return; }
        BillingResult r = client.launchBillingFlow(activity, BillingFlowParams.newBuilder().setProductDetailsParamsList(
            Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product).build())).build());
        if (r.getResponseCode() == BillingResponseCode.ITEM_ALREADY_OWNED) refresh(true);
        else if (r.getResponseCode() != BillingResponseCode.OK) tell("failed");
    }

    @Override public void onPurchasesUpdated(BillingResult r, List<Purchase> list) {
        int code = r.getResponseCode();
        if (code == BillingResponseCode.OK || code == BillingResponseCode.ITEM_ALREADY_OWNED) refresh(true);
        else tell(code == BillingResponseCode.USER_CANCELED ? "" : "failed");
    }

    /** Google refunds a purchase that is not acknowledged within three days. */
    private void confirm(Purchase p) {
        if (!p.isAcknowledged()) client.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> { });
    }
}
