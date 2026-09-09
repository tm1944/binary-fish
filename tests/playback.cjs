const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
let now = 0, tick, nativePlayCalls = 0;
const ctx = {setTransform(){},clearRect(){},drawImage(){}};
const scope = {window:{BinaryFishData:JSON.parse(fs.readFileSync(path.join(root,'assets/source.json')))},
  document:{currentScript:null,hidden:false,createElement:()=>({getContext:()=>ctx})},
  location:{href:'http://localhost/',protocol:'http:'},URL,Image:class{},setTimeout,clearTimeout,
  performance:{now:()=>now},requestAnimationFrame:cb=>(tick=cb,1),cancelAnimationFrame(){}};
vm.runInNewContext(fs.readFileSync(path.join(root,'fish.js'),'utf8'),scope);
function fish() {
  const f = new scope.window.BinaryFish({clientWidth:390,clientHeight:844,getContext:()=>ctx});
  f.renderCurrent=()=>{};
  f.video={currentTime:4,readyState:2,videoWidth:1440,videoHeight:360,paused:false,
    requestVideoFrameCallback(cb){this.frame=cb;return 1;},cancelVideoFrameCallback(){},
    pause(){this.paused=true;},play(){nativePlayCalls++;this.paused=false;return Promise.resolve();}};
  return f;
}
(async()=>{
  const f=fish();
  f.wantsPlayback=true;f.phase='swimming';f.state='playing';f.decodedTime=f.progressTime=4;
  f.lastCallbackAt=f.lastProgressAt=0;
  f.scheduleDecode();f.schedule();
  now=500;f.video.currentTime=4.5;tick(now);
  assert.equal(f.decodedTime,4.5);assert.equal(f.playbackStatus,'playing');
  assert.equal(f.frameFallback,true);assert.equal(f.lastDiagnostic.kind,'frame-callback-stalled');
  now=550;f.video.frame(550,{mediaTime:4.55});assert.equal(f.frameFallback,false);
  now=9000;f.video.paused=true;tick(now);
  assert.equal(f.state,'error');assert.equal(f.lastError.kind,'playback-stalled');
  const manual=fish();let opened=false;
  manual.openLoop=async()=>{opened=true;return true;};
  const pending=manual.play({userInitiated:true});
  assert.equal(nativePlayCalls,1);assert.equal(opened,false);
  assert.equal(manual.playbackStatus,'starting');
  manual.pause();await pending;assert.equal(opened,false);
  const rejected=fish();rejected.video.play=()=>Promise.reject(Object.assign(new Error('Denied'),{name:'NotAllowedError'}));
  assert.equal(await rejected.play({userInitiated:true}),false);
  assert.equal(rejected.lastError.kind,'blocked');assert.equal(rejected.lastError.message,'Denied');
  console.log('Passed stalled callback recovery, callback resumption, timeout, synchronous tap playback, cancellation and blocked-playback diagnostics.');
})().catch(error=>{console.error(error);process.exitCode=1;});
