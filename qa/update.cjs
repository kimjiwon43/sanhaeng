// Runs the app's real Update.java against small stand-ins for Google Play and checks when the update page opens.
// Needs a JDK: set JAVA_HOME or have javac on the path.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'update-')),bin=n=>process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin',n):n,files=[];
const put=(name,body)=>{const f=path.join(dir,...name.split('.'))+'.java',i=name.lastIndexOf('.');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,`package ${name.slice(0,i)};\n${body}`);files.push(f)};
const P='com.google.android.play.core.',R='androidx.activity.result.';
put(R+'IntentSenderRequest','public class IntentSenderRequest{}');
put(R+'ActivityResultLauncher','public class ActivityResultLauncher<T>{}');
put(R+'contract.ActivityResultContracts','public class ActivityResultContracts{public static class StartIntentSenderForResult{}}');
put('androidx.activity.ComponentActivity',`public class ComponentActivity{public boolean gone;public boolean isFinishing(){return gone;}public boolean isDestroyed(){return gone;}
public ${R}ActivityResultLauncher<${R}IntentSenderRequest> registerForActivityResult(Object c,java.util.function.Consumer<Object> r){return new ${R}ActivityResultLauncher<>();}}`);
put(P+'install.model.AppUpdateType','public class AppUpdateType{public static final int FLEXIBLE=0,IMMEDIATE=1;}');
put(P+'install.model.UpdateAvailability','public class UpdateAvailability{public static final int UPDATE_NOT_AVAILABLE=1,UPDATE_AVAILABLE=2,DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS=3;}');
put(P+'appupdate.AppUpdateInfo','public class AppUpdateInfo{public int state;public boolean allowed=true;public int updateAvailability(){return state;}public boolean isUpdateTypeAllowed(int t){return allowed&&t==1;}}');
put(P+'appupdate.AppUpdateOptions','public class AppUpdateOptions{public int type;public static Builder newBuilder(int t){Builder b=new Builder();b.o.type=t;return b;}public static class Builder{AppUpdateOptions o=new AppUpdateOptions();public AppUpdateOptions build(){return o;}}}');
put(P+'appupdate.AppUpdateManager',`public class AppUpdateManager{public AppUpdateInfo info=new AppUpdateInfo();public boolean offline;public int opened;
public class Task{public void addOnSuccessListener(java.util.function.Consumer<AppUpdateInfo> f){if(!offline)f.accept(info);}}
public Task getAppUpdateInfo(){return new Task();}public boolean startUpdateFlowForResult(AppUpdateInfo i,Object s,AppUpdateOptions o){if(o.type!=1)throw new Error("type");opened++;return true;}}`);
put(P+'appupdate.AppUpdateManagerFactory','public class AppUpdateManagerFactory{public static AppUpdateManager play;public static AppUpdateManager create(Object c){return play;}}');
put('com.kimjiwon43.sanhaeng2.Check',`import ${P}appupdate.*;public class Check{
static void is(String what,int got,int want){if(got!=want)throw new Error(what+": opened "+got+", expected "+want);System.out.println("PASS "+what);}
static int run(boolean launch,int state,boolean allowed,boolean offline,boolean gone,int resumes){AppUpdateManager p=AppUpdateManagerFactory.play=new AppUpdateManager();p.info.state=state;p.info.allowed=allowed;p.offline=offline;
androidx.activity.ComponentActivity a=new androidx.activity.ComponentActivity();a.gone=gone;Update u=new Update(a,launch);while(resumes-->0)u.check();return p.opened;}
public static void main(String[] x){
is("old version asks at launch",run(true,2,true,false,false,1),1);
is("closing it does not ask again before the next launch",run(true,2,true,false,false,4),1);
is("newest version stays quiet",run(true,1,true,false,false,2),0);
is("screen rebuilt mid-game stays quiet",run(false,2,true,false,false,2),0);
is("an accepted update goes on when the player returns",run(false,3,true,false,false,1),1);
is("offline or without Play stays quiet",run(true,2,true,true,false,2),0);
is("Play not allowing it stays quiet",run(true,2,false,false,false,1),0);
is("closed game opens nothing",run(true,2,true,false,true,1),0);
AppUpdateManager p=AppUpdateManagerFactory.play=new AppUpdateManager();p.info.state=2;p.offline=true;Update u=new Update(new androidx.activity.ComponentActivity(),true);u.check();p.offline=false;u.check();is("back online mid-climb waits for the next launch",p.opened,0);
}}`);
try{execFileSync(bin('javac'),['-encoding','UTF-8','-d',dir,...files,path.join(__dirname,'../android/src/main/java/com/kimjiwon43/sanhaeng2/Update.java')],{stdio:'inherit'});
execFileSync(bin('java'),['-cp',dir,'com.kimjiwon43.sanhaeng2.Check'],{stdio:'inherit'})}finally{fs.rmSync(dir,{recursive:true,force:true})}
