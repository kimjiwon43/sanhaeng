package com.kimjiwon43.sanhaeng2;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import java.io.OutputStream;

public final class GameActivity extends ComponentActivity {
    private WebView game;
    private byte[] pending;
    private Shop shop;
    private AdBreak ads;
    private Metrics metrics;
    private Update update;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (!wideScreen()) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff102e3b);
        game = new WebView(this);
        game.setBackgroundColor(0xff102e3b);
        frame.addView(game);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail){
                frame.removeView(view);
                view.destroy();
                game=null;
                if(!isFinishing()&&!isDestroyed())recreate();
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request){
                return loader.shouldInterceptRequest(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
        });
        game.setDownloadListener((url,ua,disposition,mime,length) -> exportPhoto(url));
        getOnBackPressedDispatcher().addCallback(this,new OnBackPressedCallback(true){
            @Override public void handleOnBackPressed(){back();}
        });
        shop = new Shop(this, json -> {
            if (game != null) game.evaluateJavascript("typeof Pass!=='undefined' && Pass.update(" + json + ")", null);
        });
        game.addJavascriptInterface(shop, "SanhaengShop");
        ads = new AdBreak(this, (kind, result) -> {
            if (game != null) game.evaluateJavascript("typeof AdMob!=='undefined' && AdMob.answer('" + kind + "','" + result + "')", null);
        });
        game.addJavascriptInterface(ads, "SanhaengAdMob");
        update = new Update(this, state == null);
        metrics = new Metrics(this);
        game.addJavascriptInterface(metrics, "SanhaengMetrics");
        game.loadUrl("https://appassets.androidplatform.net/assets/index.html");
    }

    // The climb is tall, so phones, foldables and tablets stay upright. Computers and headsets keep the wide layout.
    // Set here and not in the manifest, where it would hide the game from devices without a portrait screen.
    private boolean wideScreen(){
        PackageManager device=getPackageManager();
        for(String feature:new String[]{"org.chromium.arc","android.hardware.type.pc","com.google.android.play.feature.HPE_EXPERIENCE","android.software.xr.api.spatial"})
            if(device.hasSystemFeature(feature))return true;
        return false;
    }

    private void back(){
        if(game==null)return;
        game.evaluateJavascript("typeof gameBack==='function' && gameBack()", result -> {
            if ("false".equals(result)) moveTaskToBack(true);
        });
    }

    @Override protected void onPause(){
        if(game==null){super.onPause();return;}
        game.evaluateJavascript("typeof blurGame==='function' && blurGame()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume(){super.onResume();if(game!=null)game.onResume();if(shop!=null)shop.check();if(ads!=null)ads.check();if(update!=null)update.check();}
    @Override protected void onDestroy(){if(shop!=null)shop.close();if(ads!=null)ads.close();if(game!=null)game.destroy();super.onDestroy();}

    private void exportPhoto(String url){
        if (pending!=null || url.length()>8000000 || !url.startsWith("data:image/")) return;
        int end=url.indexOf(";base64,");
        if(end<11)return;
        String type=url.substring(5,end);
        if(!type.matches("image/(png|webp|jpeg)"))return;
        try {
            pending=Base64.decode(url.substring(end+8),Base64.DEFAULT);
            startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(type)
                .putExtra(Intent.EXTRA_TITLE,"Sanhaeng2-"+System.currentTimeMillis()+"."+type.substring(6)),1);
        } catch(RuntimeException e){pending=null;failed();}
    }
    private void failed(){Toast.makeText(this,R.string.photo_failed,Toast.LENGTH_SHORT).show();}
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code!=1)return;
        byte[] bytes=pending;
        pending=null;
        if(result!=RESULT_OK)return;
        if(data==null||data.getData()==null||bytes==null){failed();return;}
        try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
            out.write(bytes);
        }catch(Exception e){failed();}
    }
}
