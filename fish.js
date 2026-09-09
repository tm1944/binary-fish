/* The original recorded clownfish, swimming exactly as recorded.
   The clip loops on a calculated joint: frames 92 and 278 match in place,
   pose, and travel direction (matte IoU 0.85), so the hard cut reads as
   continuous swimming. Light markings (the clownfish white stripes and pale
   belly) render as paper-colored glyphs knocked out of the violet body.
   Only translation and uniform scaling affect the source fish. */
(() => {
  'use strict';
  const data = window.BinaryFishData;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const scriptURL = document.currentScript ? document.currentScript.src : location.href;
  const videoURL = new URL('assets/fish-luma-mask.mp4', scriptURL).href;
  // Calculated seamless loop joint (see VERIFICATION.md for the method).
  const LOOP_START = 92, LOOP_END = 278;

  class BinaryFish {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.context = canvas.getContext('2d');
      if (!this.context) throw new Error('Canvas 2D is unavailable');
      this.options = { color: '#554bc6', stripeColor: '#f7f7f2', stripeLuma: 155,
        characterSize: 6, swimmingSpeed: 1.15, ...options };
      this.fineCanvas = document.createElement('canvas');
      this.fineContext = this.fineCanvas.getContext('2d', { willReadFrequently: true });
      this.decodedCanvas = document.createElement('canvas');
      this.decodedContext = this.decodedCanvas.getContext('2d');
      this.mode = this.state = this.phase = 'poster';
      this.disposed = this.wantsPlayback = this.hasDecodedFrame = false;
      this.generation = this.passCount = this.bitTime = this.mediaTime = this.poseRevision = 0;
      this.decodedTime = null;
      this.video = this.callback = this.lastClock = this.videoFrame = this.cancelSeek = null;
      this.frameCost = 0;
      this.poster = new Image();
      this.poster.onload = () => { if (!this.disposed && this.mode === 'poster') this.renderCurrent(); };
      this.poster.src = data.poster;
      this.resize(canvas.clientWidth || 1200, canvas.clientHeight || 800, window.devicePixelRatio || 1);
    }

    swimRate() { return clamp(Number(this.options.swimmingSpeed) || 1.15, .25, 3); }
    frameAt(t) { return clamp(Math.floor(t * data.fps + 1e-5), 0, data.frameCount - 1); }

    resize(width, height, pixelRatio = 1) {
      if (this.disposed) return;
      this.width = Math.max(1, width); this.height = Math.max(1, height);
      this.pixelRatio = clamp(pixelRatio, 1, 2);
      this.canvas.width = Math.round(this.width * this.pixelRatio);
      this.canvas.height = Math.round(this.height * this.pixelRatio);
      this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
      this.fontSize = this.options.characterSize;
      this.cellWidth = this.fontSize * .62; this.cellHeight = this.fontSize * 1.02;
      this.scale = Math.min(this.width * (this.width < 640 ? .76 : this.width < 1000 ? .48 : .42) / 270, this.height * .62 / 215, 760 / 270);
      this.layoutRevision = (this.layoutRevision || 0) + 1;
      this.renderCurrent();
    }

    clear() {
      this.context.globalAlpha = 1;
      this.context.clearRect(0, 0, this.width, this.height);
      this.drawnGlyphs = 0;
      this.visibleGlyphs = 0;
      this.bounds = { left: this.width / 2, top: this.height / 2,
        right: this.width / 2, bottom: this.height / 2 };
    }

    // Luma above this renders as a paper-colored marking glyph instead of a
    // body glyph. ~155 keeps every true white stripe cell while also catching
    // the pale belly; measured against the color source it holds ~70%+ precision.
    stripeThreshold() {
      const v = Number(this.options.stripeLuma);
      return Number.isFinite(v) ? clamp(v, 0, 255) : 155;
    }

    // The recorded silhouette center, exactly as recorded: no smoothing, no
    // authored travel. This is what makes the fish swim like in the video.
    recordedCenter(mediaTime) {
      const frame = clamp(mediaTime * data.fps, 0, data.frameCount - 1);
      const i = Math.floor(frame), j = Math.min(i + 1, data.frameCount - 1), t = frame - i;
      const a = data.frameBounds[i], b = data.frameBounds[j];
      return { x: ((a[0]+a[2])/2) * (1-t) + ((b[0]+b[2])/2) * t,
        y: ((a[1]+a[3])/2) * (1-t) + ((b[1]+b[3])/2) * t };
    }

    // Fixed stage the recorded center maps to. The weave around this point
    // is the source footage itself, not page travel. Nudged right of center
    // on wide screens so the weave clears the name; small screens keep true
    // center so the body never clips an edge.
    stagePoint() { return { x: this.width * (this.width < 1000 ? .5 : .68), y: this.height * .46 }; }

    layout(poster = false) {
      const box = (poster && data.posterBounds) || data.scenes[0].bounds;
      const pad = Math.max(4, Math.max(box[2]-box[0], box[3]-box[1])*.04);
      const x0 = clamp(box[0]-pad, 0, data.width-1), y0 = clamp(box[1]-pad, 0, data.height-1);
      const x1 = clamp(box[2]+pad, x0+1, data.width), y1 = clamp(box[3]+pad, y0+1, data.height);
      const srcW = x1-x0, srcH = y1-y0, scale = this.scale;
      const anchor = poster ? { x: (data.posterFishBounds[0]+data.posterFishBounds[2])/2,
        y: (data.posterFishBounds[1]+data.posterFishBounds[3])/2 }
        : this.recordedCenter(this.decodedTime ?? 0);
      const stage = this.stagePoint();
      const position = poster ? { x: this.width * (this.width < 640 ? .58 : .76),
        y: this.height * (this.width < 640 ? .74 : .43) }
        : { x: stage.x, y: stage.y };
      this.position = position;
      return { x0, y0, srcW, srcH, scale,
        originX: position.x - (anchor.x-x0)*scale,
        originY: position.y - (anchor.y-y0)*scale };
    }

    sampleGlyphs(source, poster = false) {
      const l = this.layout(poster);
      const width = source.naturalWidth || source.width;
      const height = source.naturalHeight || source.height;
      if (!width || !height) return [];
      const cols = this.columns = Math.max(1, Math.round(l.srcW*l.scale/this.cellWidth));
      const rows = this.rows = Math.max(1, Math.round(l.srcH*l.scale/this.cellHeight));
      if (this.fineCanvas.width !== cols*2 || this.fineCanvas.height !== rows) {
        this.fineCanvas.width = cols*2; this.fineCanvas.height = rows;
      }
      const plane = width/(data.packedChannels || 3), sx = plane/data.width, sy = height/data.height;
      for (let c = 0; c < 2; c++) this.fineContext.drawImage(source,
        c*plane+l.x0*sx, l.y0*sy, l.srcW*sx, l.srcH*sy, c*cols, 0, cols, rows);
      const pixels = this.fineContext.getImageData(0,0,cols*2,rows).data;
      const glyphs = [];
      const stripeAt = this.stripeThreshold();
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const i = (row*cols*2+col)*4;
        const matte = pixels[i+cols*4]/255;
        if (matte < .018) continue;
        const luma = pixels[i];
        const opacity = Math.pow(matte,.42)*(.40+.60*(1-luma/255*.50));
        if (opacity < .04) continue;
        const seed = (Math.imul(col+17,374761393)^Math.imul(row+31,668265263))>>>0;
        glyphs.push({ targetX: l.x0+(col+.5)*l.srcW/cols,
          targetY: l.y0+(row+.5)*l.srcH/rows, opacity, seed, stripe: luma > stripeAt });
      }
      return glyphs;
    }

    paintGlyphs(glyphs, poster = false) {
      this.clear();
      const l = this.layout(poster), ctx = this.context;
      ctx.font = `500 ${this.fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const p of glyphs) {
        if (p.opacity < .04) continue;
        // Markings knock out to paper; body stays violet. One fillStyle per
        // glyph keeps pixel output identical to the parity reference.
        ctx.fillStyle = p.stripe ? this.options.stripeColor : this.options.color;
        const x = l.originX+(p.targetX-l.x0)*l.scale, y = l.originY+(p.targetY-l.y0)*l.scale;
        const tick = Math.floor((poster?0:this.bitTime)*(1.6+p.seed%2*.4)+p.seed%97/97);
        let hash = (p.seed^Math.imul(tick+1,1274126177))>>>0;
        hash = Math.imul(hash^hash>>>13,1274126177);
        ctx.globalAlpha = p.opacity;
        ctx.fillText(((hash^hash>>>16)&1)?'1':'0',x,y);
        this.drawnGlyphs++;
        if (x+this.cellWidth/2 > 0 && x-this.cellWidth/2 < this.width
            && y+this.cellHeight/2 > 0 && y-this.cellHeight/2 < this.height) this.visibleGlyphs++;
        left = Math.min(left,x-this.cellWidth/2); right = Math.max(right,x+this.cellWidth/2);
        top = Math.min(top,y-this.cellHeight/2); bottom = Math.max(bottom,y+this.cellHeight/2);
      }
      ctx.globalAlpha = 1;
      if (this.drawnGlyphs) this.bounds = { left, top, right, bottom };
    }

    renderCurrent() {
      if (this.disposed) return;
      try {
        if (this.mode === 'poster') {
          if (this.poster.complete && this.poster.naturalWidth) this.paintGlyphs(this.sampleGlyphs(this.poster,true),true);
          else this.clear();
        } else if (this.hasDecodedFrame) {
          if (this.glyphCacheRevision !== this.poseRevision || this.glyphCacheLayout !== this.layoutRevision) {
            this.glyphCache = this.sampleGlyphs(this.decodedCanvas);
            this.glyphCacheRevision = this.poseRevision;
            this.glyphCacheLayout = this.layoutRevision;
          }
          this.paintGlyphs(this.glyphCache);
        } else this.clear();
      } catch (_) { if (this.mode !== 'poster') this.fail(); }
    }

    reportPlayback(status) {
      this.playbackStatus = status;
      if (this.onPlaybackChange) this.onPlaybackChange(status);
    }

    createVideo(direct = false) {
      const video = this.video = document.createElement('video');
      video.muted = video.defaultMuted = video.playsInline = true;
      video.loop = false; video.preload = 'auto';
      video.setAttribute('playsinline','');
      this.onVideoError = () => { if (!this.disposed) this.fail('decode', video.error); };
      this.onVideoEnded = () => {
        if (!this.disposed && this.wantsPlayback && this.phase === 'swimming') this.loopSeek();
      };
      video.addEventListener('error',this.onVideoError);
      video.addEventListener('ended',this.onVideoEnded);
      if (direct) video.src = videoURL;
      else this.loadVideoSource();
    }

    // Fetch the whole clip once and play it from a blob URL. Plain static
    // servers (e.g. `python3 -m http.server`) ignore Range requests, which
    // leaves the browser with nothing seekable: every seek then snaps back
    // to zero and the swim stalls on its opening decode. A blob URL needs
    // no ranges at all, so local preview and range-capable hosting behave
    // identically. Falls back to a direct src if fetch is unavailable.
    loadVideoSource() {
      const video = this.video;
      if (!video || typeof fetch !== 'function') { if (video) video.src = videoURL; return; }
      fetch(videoURL).then(response => {
        if (!response.ok) throw new Error('video fetch ' + response.status);
        return response.blob();
      }).then(blob => {
        if (this.disposed || !this.video || this.directSource) return;
        this.videoBlobURL = URL.createObjectURL(blob);
        video.src = this.videoBlobURL;
      }).catch(() => {
        if (!this.disposed && this.video && !this.directSource) video.src = videoURL;
      });
    }

    acceptFrame(mediaTime) {
      const v = this.video;
      if (!v || v.readyState < 2 || !v.videoWidth) return false;
      if (this.decodedCanvas.width !== v.videoWidth || this.decodedCanvas.height !== v.videoHeight) {
        this.decodedCanvas.width = v.videoWidth; this.decodedCanvas.height = v.videoHeight;
      }
      this.decodedContext.drawImage(v,0,0);
      this.decodedTime = this.mediaTime = mediaTime;
      this.hasDecodedFrame = true; this.poseRevision++;
      if (this.phase === 'swimming' && mediaTime > this.progressTime + .001) {
        this.progressTime = mediaTime;
        this.lastProgressAt = performance.now();
        this.reportPlayback('playing');
      }
      return true;
    }

    cancelDecode() {
      if (this.videoFrame !== null && this.video) this.video.cancelVideoFrameCallback(this.videoFrame);
      this.videoFrame = null;
    }

    scheduleDecode() {
      const video = this.video;
      if (!video || !video.requestVideoFrameCallback || this.videoFrame !== null
          || !this.wantsPlayback || this.disposed || this.phase !== 'swimming') return;
      const generation = this.generation;
      this.videoFrame = video.requestVideoFrameCallback((_,metadata) => {
        this.videoFrame = null;
        if (generation !== this.generation || !this.wantsPlayback || this.disposed || this.phase !== 'swimming') return;
        this.lastCallbackAt = performance.now();
        this.frameFallback = false;
        try { this.acceptFrame(metadata.mediaTime); this.scheduleDecode(); }
        catch (error) { this.fail('decode', error); }
      });
    }

    // An offscreen seek must finish before the next pass begins. seeked establishes
    // the requested decoded frame; RVFC consumes its presentation where present.
    // The painted seeked fallback also works in browsers without RVFC.
    decodeHeldFrame(target) {
      if (this.cancelSeek) this.cancelSeek();
      this.cancelDecode();
      const video = this.video, generation = this.generation;
      video.pause();
      return new Promise(resolve => {
        let done = false, seekStarted = false, frameCallback = null;
        let fallback = null, paint1 = null, paint2 = null;
        const valid = () => !this.disposed && this.wantsPlayback && generation === this.generation;
        const finish = success => {
          if (done) return;
          done = true;
          clearTimeout(timeout); clearTimeout(fallback);
          if (paint1 !== null) cancelAnimationFrame(paint1);
          if (paint2 !== null) cancelAnimationFrame(paint2);
          if (frameCallback !== null && video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frameCallback);
          video.removeEventListener('loadedmetadata',seek);
          video.removeEventListener('loadeddata',onReady);
          video.removeEventListener('seeked',onReady);
          video.removeEventListener('error',onError);
          if (this.cancelSeek === cancel) this.cancelSeek = null;
          resolve(success);
        };
        const cancel = () => finish(false);
        const complete = timestamp => {
          if (done) return;
          if (!valid()) { finish(false); return; }
          if (video.seeking || video.readyState < 2) return;
          if (this.frameAt(timestamp) !== this.frameAt(target)) return;
          video.pause();
          if (this.acceptFrame(target)) finish(true);
        };
        const paintedFallback = () => {
          if (done || !valid() || paint1 !== null || paint2 !== null) return;
          paint1 = requestAnimationFrame(() => {
            paint1 = null;
            paint2 = requestAnimationFrame(() => { paint2 = null; complete(video.currentTime); });
          });
        };
        const onReady = () => {
          if (!seekStarted || video.seeking || video.readyState < 2 || Math.abs(video.currentTime-target) > 1/data.fps) return;
          if (video.requestVideoFrameCallback) {
            clearTimeout(fallback); fallback = setTimeout(paintedFallback,120);
          } else paintedFallback();
        };
        const seek = () => {
          if (seekStarted || !valid() || video.readyState < 1) return;
          seekStarted = true;
          if (video.requestVideoFrameCallback) frameCallback = video.requestVideoFrameCallback((_,m) => {
            frameCallback = null; complete(m.mediaTime);
          });
          // A sub-frame seek forces a new decode even on initial timezero,
          // while remaining strictly inside the requested source frame.
          video.currentTime = target + .0001;
          onReady();
        };
        const onError = () => finish(false);
        const timeout = setTimeout(() => finish(false),15000);
        this.cancelSeek = cancel;
        video.addEventListener('loadedmetadata',seek);
        video.addEventListener('loadeddata',onReady);
        video.addEventListener('seeked',onReady);
        video.addEventListener('error',onError);
        seek();
      });
    }

    // Decode the loop start and resume swimming there. Counted loops drive
    // observer/test pass counts; the initial load is not counted.
    async openLoop(countIt) {
      const generation = this.generation;
      this.phase = 'loading';
      if (countIt) this.passCount++;
      const ready = await this.decodeHeldFrame(LOOP_START / data.fps);
      if (generation !== this.generation || !this.wantsPlayback || this.disposed) return false;
      if (!ready) { this.fail(); return false; }
      this.mode = 'video';
      return this.startSwimming();
    }

    // Jump back to the loop start. The joint frames match in place, pose,
    // and travel direction, so the cut reads as continuous swimming.
    async loopSeek() {
      if (this.phase !== 'swimming') return false;
      return this.openLoop(true);
    }

    async startSwimming() {
      const generation = this.generation;
      this.mode = 'video'; this.phase = 'swimming'; this.state = 'playing';
      this.video.playbackRate = this.swimRate();
      this.progressTime = this.decodedTime ?? this.video.currentTime;
      this.lastProgressAt = this.lastCallbackAt = performance.now();
      this.scheduleDecode();
      try {
        await this.video.play();
        if (generation !== this.generation || !this.wantsPlayback || this.disposed) return false;
        this.scheduleDecode(); this.schedule();
        return true;
      } catch (error) {
        if (generation === this.generation && this.wantsPlayback && !this.disposed) this.fail(error.name === 'NotAllowedError' ? 'blocked' : 'decode', error);
        return false;
      }
    }

    async play({ userInitiated = false } = {}) {
      if (this.disposed) return false;
      if (location.protocol === 'file:') { this.showPoster(); return false; }
      if (this.wantsPlayback) return true;
      this.wantsPlayback = true; this.generation++;
      this.reportPlayback('starting');
      if (!this.video) this.createVideo(userInitiated);
      if (userInitiated) {
        // Call the native play method within the tap, before awaiting a seek.
        const generation = this.generation;
        try {
          if (!this.video.currentSrc && !this.video.src) {
            this.directSource = true;
            this.video.src = videoURL;
          }
          await this.video.play();
        } catch (error) {
          if (generation === this.generation) this.fail(error.name === 'NotAllowedError' ? 'blocked' : 'decode', error);
          return false;
        }
        if (generation !== this.generation || !this.wantsPlayback) return false;
      }
      this.lastClock = null;
      if (this.phase === 'swimming') {
        if (this.video.ended) return this.loopSeek();
        return this.startSwimming();
      }
      // Resume a paused decode with a fresh one; the generation guard
      // invalidates the stale attempt.
      return this.openLoop(false);
    }

    schedule() {
      if (!this.wantsPlayback || this.disposed || this.callback !== null || this.state !== 'playing') return;
      this.callback = requestAnimationFrame(now => {
        this.callback = null;
        if (!this.wantsPlayback || this.disposed) return;
        if (document.hidden) { this.pause(); return; }
        const start = performance.now();
        const dt = this.lastClock === null ? 0 : clamp((now-this.lastClock)/1000,0,.05);
        this.lastClock = now; this.bitTime += dt;
        if (this.phase === 'swimming') {
          if (this.video.ended || this.frameAt(this.decodedTime ?? 0) >= LOOP_END) this.loopSeek();
          else {
            const stalled = start - this.lastCallbackAt > 250;
            if ((!this.video.requestVideoFrameCallback || stalled) && !this.video.seeking && !this.video.paused) {
              if (stalled && this.video.currentTime > (this.decodedTime ?? 0) + .001) {
                this.frameFallback = true;
                this.lastDiagnostic = { kind: 'frame-callback-stalled', mediaTime: this.video.currentTime };
              }
              try { this.acceptFrame(this.video.currentTime); }
              catch (error) { this.fail('decode', error); return; }
            }
            if (start - this.lastProgressAt > 8000) { this.fail('playback-stalled'); return; }
            this.renderCurrent();
          }
        }
        this.frameCost = this.frameCost * .95 + (performance.now() - start) * .05;
        this.schedule();
      });
    }

    stopFrame() {
      if (this.callback !== null) cancelAnimationFrame(this.callback);
      this.callback = this.lastClock = null;
      this.cancelDecode();
    }

    pause() {
      if (this.disposed) return;
      this.wantsPlayback = false; this.generation++;
      if (this.video) this.video.pause();
      if (this.cancelSeek) this.cancelSeek();
      this.stopFrame();
      if (this.state !== 'poster' && this.state !== 'error') this.state = 'paused';
      this.reportPlayback('paused');
    }

    showPoster() {
      if (this.disposed) return;
      this.pause(); this.mode = this.state = this.phase = 'poster';
      this.renderCurrent();
    }

    fail(kind = 'decode', error) {
      this.lastError = { kind, name: error?.name || null, message: error?.message || null, code: error?.code || null };
      this.showPoster(); this.state = 'error'; this.reportPlayback('error');
    }

    dispose() {
      if (this.disposed) return;
      this.pause(); this.disposed = true;
      this.poster.onload = null;
      if (this.videoBlobURL && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(this.videoBlobURL);
        this.videoBlobURL = null;
      }
      if (this.video) {
        this.video.removeEventListener('error',this.onVideoError);
        this.video.removeEventListener('ended',this.onVideoEnded);
        this.video.removeAttribute('src'); this.video.load(); this.video = null;
      }
      this.fineCanvas.width = this.fineCanvas.height = 0;
      this.decodedCanvas.width = this.decodedCanvas.height = 0;
      this.glyphCache = null;
      this.clear(); this.state = 'disposed';
    }
  }
  window.BinaryFish = BinaryFish;
})();
