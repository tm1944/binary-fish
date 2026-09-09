const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function setup(reduce) {
  const element = () => ({hidden:true, attrs:{}, listeners:{}, textContent:'',
    setAttribute(k,v){this.attrs[k]=v;}, addEventListener(k,v){this.listeners[k]=v;},
    removeEventListener(){}, querySelector(){return element();},
    getBoundingClientRect(){return {width:390,height:844};}});
  const elements = Object.fromEntries(['fish','motion-toggle','theme-toggle'].map(id=>[id,element()]));
  const preference = {matches:reduce,addEventListener(k,v){this.change=v;},removeEventListener(){}};
  const document = {hidden:false, listeners:{}, documentElement:{dataset:{}},
    getElementById:id=>elements[id],querySelector:()=>element(),
    addEventListener(k,v){this.listeners[k]=v;},removeEventListener(){}};
  let fish;
  class Fish {
    constructor(){fish=this;this.options={};this.hasDecodedFrame=false;}
    renderCurrent(){} resize(){} dispose(){}
    pause(){if(this.state!=='poster')this.state='paused';}
    showPoster(){this.state='poster';}
    play(){if(this.fail)return Promise.resolve(false);this.state='playing';this.hasDecodedFrame=true;return Promise.resolve(true);}
  }
  const window = {BinaryFish:Fish,matchMedia:q=>q.includes('reduced')?preference:{matches:false,addEventListener(){}},addEventListener(){},removeEventListener(){}};
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../main.js'),'utf8'),
    {window,document,localStorage:{getItem(){return null;}},ResizeObserver:class {observe(){}},console});
  return {fish,document,preference,button:elements['motion-toggle']};
}
(async()=>{
  const normal=setup(false);
  assert.equal(normal.button.hidden,false);assert.equal(normal.fish.state,'playing');
  assert.equal(normal.button.textContent,'Pause fish');
  normal.button.listeners.click();assert.equal(normal.fish.state,'paused');
  assert.equal(normal.button.textContent,'Animate fish');
  normal.button.listeners.click();assert.equal(normal.fish.state,'playing');
  const s=setup(true);
  assert.equal(s.button.hidden,false);assert.equal(s.fish.state,'poster');
  assert.equal(s.button.textContent,'Animate fish');
  s.button.listeners.click();await Promise.resolve();
  assert.equal(s.fish.state,'playing');assert.equal(s.button.textContent,'Pause fish');
  s.document.hidden=true;s.document.listeners.visibilitychange();assert.equal(s.fish.state,'paused');
  s.document.hidden=false;s.document.listeners.visibilitychange();assert.equal(s.fish.state,'playing');
  s.button.listeners.click();assert.equal(s.fish.state,'paused');
  s.fish.fail=true;s.button.listeners.click();await new Promise(setImmediate);
  assert.equal(s.fish.state,'poster');assert.equal(s.button.textContent,'Animate fish');
  s.fish.fail=false;s.button.listeners.click();assert.equal(s.fish.state,'playing');
  s.preference.matches=false;s.preference.change();assert.equal(s.button.hidden,false);
  s.preference.matches=true;s.preference.change();assert.equal(s.fish.state,'poster');
  assert.equal(s.button.attrs['aria-pressed'],'false');
  assert.equal(setup(true).fish.state,'poster');
  console.log('Passed motion defaults, opt-in, pause, retry, visibility recovery, preference reset and fresh-visit reset.');
})().catch(e=>{console.error(e);process.exitCode=1;});
