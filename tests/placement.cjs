const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const data = JSON.parse(fs.readFileSync(path.join(root,'assets/source.json')));
const context = {setTransform(){},clearRect(){},drawImage(){},fillText(){}};
const canvas = {clientWidth:1440,clientHeight:900,getContext:()=>context};
const scope = {window:{BinaryFishData:data,devicePixelRatio:1},
  document:{currentScript:null,createElement:()=>({getContext:()=>context})},
  location:{href:'http://localhost/'},URL,Image:class{},clearTimeout,setTimeout,
  performance:{now:()=>0},cancelAnimationFrame(){},requestAnimationFrame(){return 0;}};
vm.runInNewContext(fs.readFileSync(path.join(root,'fish.js'),'utf8'),scope);
const fish = new scope.window.BinaryFish(canvas);
const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
assert.equal(fish.swimRate(),1.15);
assert.equal(data.frameCount,335);
assert.equal(fish.stripeThreshold(),155);
const LOOP_START = 92, LOOP_END = 278;
const span = [[1440,900],[2560,1440],[768,1024],[390,844],[320,568],[844,390]];
let frames=0;
// The fish plays the recording 1:1 inside its loop: layout must map each
// recorded center to the fixed stage, with uniform scale preserving every
// pairwise displacement.
for(const [width,height] of span){
  fish.resize(width,height,3);
  assert.equal(fish.fontSize,6);assert.equal(fish.pixelRatio,2);
  const scale=fish.scale;
  fish.mode='video';
  for(let frame=LOOP_START;frame<=LOOP_END;frame+=7){
    fish.decodedTime=fish.mediaTime=frame/data.fps;
    const l=fish.layout();
    near(l.scale,scale);
    for(const value of Object.values(l))assert.ok(Number.isFinite(value));
    const b=data.frameBounds[frame];
    const anchor={x:(b[0]+b[2])/2,y:(b[1]+b[3])/2};
    const recorded=fish.recordedCenter(frame/data.fps);
    near(recorded.x,anchor.x);near(recorded.y,anchor.y);
    const stage=fish.stagePoint();
    near(l.originX+(anchor.x-l.x0)*l.scale,stage.x);
    near(l.originY+(anchor.y-l.y0)*l.scale,stage.y);
    const x=x=>l.originX+(x-l.x0)*l.scale,y=y=>l.originY+(y-l.y0)*l.scale;
    near(x(b[2])-x(b[0]),(b[2]-b[0])*scale);
    near(y(b[3])-y(b[1]),(b[3]-b[1])*scale);
    frames++;
  }
  // Fractional clocks interpolate the recorded center continuously.
  for(let frame=LOOP_START+1;frame<LOOP_END;frame+=11){
    const a=fish.recordedCenter(frame/data.fps),b=fish.recordedCenter((frame+.0001)/data.fps);
    assert.ok(Math.abs(a.x-b.x)<.05&&Math.abs(a.y-b.y)<.05);
  }
  // The joint matches in place: end and start centers coincide closely, and
  // the loop trigger fires exactly at the end bound. Residual center gap is
  // ~9.5 source px (~24 page px at desktop scale): one small step, covered by
  // the matching silhouette (IoU 0.85) and travel direction.
  const endC=fish.recordedCenter(LOOP_END/data.fps),startC=fish.recordedCenter(LOOP_START/data.fps);
  assert.ok(Math.hypot(endC.x-startC.x,endC.y-startC.y)<12,`Loop joint holds place at ${width}x${height}`);
  const bE=data.frameBounds[LOOP_END],bS=data.frameBounds[LOOP_START];
  assert.ok(Math.abs((bE[2]-bE[0])-(bS[2]-bS[0]))<12,'Joint poses share silhouette width');
  assert.equal(fish.frameAt(LOOP_END/data.fps),LOOP_END);
  // The fish is on stage through the whole loop, including across the joint.
  for(const frame of [LOOP_START,150,200,LOOP_END]){
    fish.decodedTime=fish.mediaTime=frame/data.fps;
    const b=data.frameBounds[frame];
    const glyphs=[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]
      .map(([targetX,targetY])=>({targetX,targetY,opacity:.8,seed:42}));
    fish.paintGlyphs(glyphs);
    assert.ok(fish.visibleGlyphs>0,`Loop frame ${frame} is on stage at ${width}x${height}`);
  }
  // The effect channel is gone: paint is a pure function of the glyphs.
  fish.paintGlyphs([{targetX:100,targetY:100,opacity:.8,seed:7}]);
  const once=JSON.stringify(fish.bounds);
  fish.paintGlyphs([{targetX:100,targetY:100,opacity:.8,seed:7}]);
  assert.equal(JSON.stringify(fish.bounds),once,'Paint is deterministic');
  fish.mode='poster';fish.phase='poster';
  const l=fish.layout(true),pb=data.posterFishBounds;
  assert.ok(l.originX+(pb[2]-l.x0)*l.scale>0);
  assert.ok(l.originX+(pb[0]-l.x0)*l.scale<width);
}
// Guards: the loop seek only fires while swimming.
(async () => {
fish.resize(1440,900);
fish.phase='poster';
assert.equal(await fish.loopSeek(),false,'loopSeek ignores non-swimming phases');
// Stripe classification honors its option and clamps.
assert.equal(new scope.window.BinaryFish(canvas,{stripeLuma:200}).stripeThreshold(),200);
assert.equal(new scope.window.BinaryFish(canvas,{stripeLuma:9999}).stripeThreshold(),255);
assert.equal(new scope.window.BinaryFish(canvas,{stripeLuma:'nope'}).stripeThreshold(),155);
// Pause freezes the frame clock; phases only advance through their driver.
fish.mode='video';fish.phase='swimming';fish.state='playing';fish.bitTime=3;
fish.pause();
assert.equal(fish.state,'paused');
assert.equal(fish.bitTime,3);
fish.dispose();fish.dispose();fish.resize(10,10);fish.showPoster();
assert.equal(fish.state,'disposed');
assert.equal(Object.hasOwn(fish,'model'),false);
console.log(`Passed ${frames} loop-pose placements across six viewports, joint continuity, stripe options, poster placement, and cleanup.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
