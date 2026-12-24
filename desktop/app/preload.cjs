'use strict';
// The settings sheet shows its screen and quit rows only when this exists.
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktop',{
 toggleFull:()=>ipcRenderer.send('full'),
 quit:()=>ipcRenderer.send('quit'),
 onFull:f=>{ipcRenderer.on('full',(_,on)=>f(on===true))}
});
