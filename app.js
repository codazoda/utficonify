// app.js - UTF Favicon Generator (vanilla JS)
// NOTE: When opening index.html via file:// some browsers (notably Firefox) may
// restrict certain canvas and file APIs (e.g. toBlob or creating downloads) due
// to origin and security policies. If you encounter inconsistent behavior while
// testing, serve the directory with a local static server (see quickstart.md) to
// ensure parity across browsers.

const AppState = { char: '', bgColor: null, fgColor: '#000000' };
const RenderConfig = { EXPORT_SIZES: [16,32,48,512], PREVIEW_SIZE:512, PADDING_FACTOR:0.85, FONT_FAMILY:'system-ui, -apple-system, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif' };

const el = id=>document.getElementById(id);

// DevicePixelRatio helpers: normalize canvas backing store for crisp rendering at small sizes
function normalizeCanvasForDPR(canvas, cssSize){
  const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
  // OffscreenCanvas has no style; DOM canvas should keep CSS size while backing store is scaled
  if(typeof OffscreenCanvas !== 'undefined' && canvas instanceof OffscreenCanvas){
    canvas.width = Math.max(1, Math.floor(cssSize * dpr));
    canvas.height = Math.max(1, Math.floor(cssSize * dpr));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
  } else {
    // DOM canvas
    canvas.width = Math.max(1, Math.floor(cssSize * dpr));
    canvas.height = Math.max(1, Math.floor(cssSize * dpr));
    canvas.style.width = cssSize + 'px';
    canvas.style.height = cssSize + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
}

// Grapheme segmentation
const segmenter = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter() : null;
function firstGrapheme(str){
  if(!str) return '';
  if(segmenter){
    const it = segmenter.segment(str)[Symbol.iterator]();
    const r = it.next();
    return r.done ? '' : r.value.segment;
  }
  // fallback to first code point
  return Array.from(str)[0]||'';
}

// Measure text and binary search font size
function measureTextHeight(ctx, text){
  const m = ctx.measureText(text);
  const h = (m.actualBoundingBoxAscent||0) + (m.actualBoundingBoxDescent||0);
  return { width: m.width, height: h };
}

function findMaxFontSize(ctx, text, maxDim){
  // maxDim is expected in CSS pixels; limit high bound to that value for performance
  let lo=1, hi=Math.max(1, Math.floor(maxDim)), best=1;
  while(lo<=hi){
    const mid = Math.floor((lo+hi)/2);
    ctx.font = `${mid}px ${RenderConfig.FONT_FAMILY}`;
    const m = measureTextHeight(ctx,text);
    if(m.width <= maxDim && m.height <= maxDim){ best=mid; lo=mid+1;} else { hi=mid-1; }
  }
  return best;
}

function clearCanvas(canvas){
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
}

function renderCharToCanvas(canvas, char, bgColor, fgColor){
  const ctx = canvas.getContext('2d');
  // Determine devicePixelRatio and compute CSS pixel size for layout
  const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
  const cssW = Math.max(1, Math.floor(canvas.width / dpr));
  const cssH = Math.max(1, Math.floor(canvas.height / dpr));
  // Ensure the context maps CSS pixels to canvas backing store pixels
  ctx.setTransform(dpr,0,0,dpr,0,0);
  // clear using CSS pixel coords
  ctx.clearRect(0,0,cssW,cssH);
  // paint background if solid
  if(bgColor){ ctx.fillStyle = bgColor; ctx.fillRect(0,0,cssW,cssH); }
  // prepare font size (work in CSS pixels)
  const padding = RenderConfig.PADDING_FACTOR;
  const maxDim = Math.floor(cssW * padding);
  const fontSize = findMaxFontSize(ctx, char, maxDim);
  ctx.font = `${fontSize}px ${RenderConfig.FONT_FAMILY}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  // measure ascent/descent
  const m = ctx.measureText(char);
  const ascent = m.actualBoundingBoxAscent||fontSize*0.75;
  const descent = m.actualBoundingBoxDescent||fontSize*0.25;
  const totalH = ascent + descent;
  const x = cssW/2;
  const y = cssH/2 + (ascent - totalH/2);
  // fill text
  ctx.fillStyle = fgColor || '#000';
  ctx.fillText(char, x, y);
}

// Export PNGs at sizes - returns Promise<Map<size, Blob>>
function exportPngs(char, bgColor, fgColor, options={pixelPerfect:false, scale:4}){
  const sizes = RenderConfig.EXPORT_SIZES;
  const promises = sizes.map(size => new Promise((resolve)=>{
    const pixelPerfect = !!options.pixelPerfect;
    const scale = Math.max(1, Math.floor(options.scale || 3));
    if(pixelPerfect){
      // render at a larger logical size and downscale with nearest-neighbor to preserve hard pixels
      const srcCssSize = size * scale;
      let srcCanvas;
      if(typeof OffscreenCanvas !== 'undefined'){
        srcCanvas = new OffscreenCanvas(srcCssSize, srcCssSize);
        normalizeCanvasForDPR(srcCanvas, srcCssSize);
      } else {
        srcCanvas = document.createElement('canvas');
        normalizeCanvasForDPR(srcCanvas, srcCssSize);
      }
      renderCharToCanvas(srcCanvas, char, bgColor, fgColor);
      // create destination canvas at target size and draw without smoothing
      let dstCanvas;
      if(typeof OffscreenCanvas !== 'undefined'){
        dstCanvas = new OffscreenCanvas(size, size);
        normalizeCanvasForDPR(dstCanvas, size);
      } else {
        dstCanvas = document.createElement('canvas');
        normalizeCanvasForDPR(dstCanvas, size);
      }
      const dstCtx = dstCanvas.getContext('2d');
      // disable smoothing to keep pixelated nearest-neighbor downscale
      if('imageSmoothingEnabled' in dstCtx){ dstCtx.imageSmoothingEnabled = false; dstCtx.imageSmoothingQuality = 'low'; }
      // draw source onto destination (CSS pixel coords)
      dstCtx.drawImage(srcCanvas, 0,0, size, size);
      if(dstCanvas.convertToBlob){ dstCanvas.convertToBlob({type:'image/png'}).then(b=>resolve([size,b])); }
      else { dstCanvas.toBlob(b=>resolve([size,b]), 'image/png'); }
    } else {
      let canvas;
      if(typeof OffscreenCanvas !== 'undefined'){
        canvas = new OffscreenCanvas(size,size);
        normalizeCanvasForDPR(canvas, size);
      } else {
        canvas = document.createElement('canvas');
        normalizeCanvasForDPR(canvas, size);
      }
      // render scaled: use same algorithm but adapt canvas size
      renderCharToCanvas(canvas, char, bgColor, fgColor);
      // toBlob
      if(canvas.convertToBlob){
        canvas.convertToBlob({type:'image/png'}).then(b=>resolve([size,b]));
      } else {
        canvas.toBlob(b=>resolve([size,b]), 'image/png');
      }
    }
  }));
  return Promise.all(promises).then(results=>new Map(results));
}

// CRC32 table
const crcTable = new Uint32Array(256);
(function(){
  for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++){ c = ((c&1) ? (0xEDB88320 ^ (c>>>1)) : (c>>>1)); } crcTable[n]=c; }
})();
function crc32(buf){
  let crc = 0 ^ (-1);
  for(let i=0;i<buf.length;i++){ crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF]; }
  return (crc ^ (-1)) >>> 0;
}

function strToUtf8Bytes(str){
  return new TextEncoder().encode(str);
}

// buildZip: Creates a PKZIP archive using the store (no compression) method.
// Decision: Use store method because PNGs are already compressed; this avoids
// implementing DEFLATE while producing a valid ZIP archive. The function writes
// per-file local headers, central directory entries, and the EOCD record, computing
// CRC32 per-file using a precomputed crcTable.
function buildZip(fileMap){
  // fileMap: Map<filename, Uint8Array>
  const files = [];
  for(const [name, data] of fileMap){ files.push({name, data}); }
  let offset = 0;
  const localHeaders = [];
  const centralHeaders = [];
  const chunks = [];
  for(const f of files){
    const nameBytes = strToUtf8Bytes(f.name);
    const crc = crc32(f.data);
    const compSize = f.data.length; const uncompSize = f.data.length;
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(localHeader.buffer);
    let p=0;
    view.setUint32(p,0x04034b50,true); p+=4; // signature
    view.setUint16(p,20,true); p+=2; // ver needed
    view.setUint16(p,0,true); p+=2; // flags
    view.setUint16(p,0,true); p+=2; // method=0 store
    view.setUint16(p,0,true); p+=2; // mod time
    view.setUint16(p,0,true); p+=2; // mod date
    view.setUint32(p,crc,true); p+=4;
    view.setUint32(p,compSize,true); p+=4;
    view.setUint32(p,uncompSize,true); p+=4;
    view.setUint16(p,nameBytes.length,true); p+=2;
    view.setUint16(p,0,true); p+=2;
    localHeader.set(nameBytes,30);
    // assemble
    chunks.push(localHeader);
    chunks.push(f.data);
    localHeaders.push({offset, name:f.name, crc, compSize, uncompSize});
    offset += localHeader.length + f.data.length;
  }
  const centralStart = offset;
  for(const lh of localHeaders){
    const nameBytes = strToUtf8Bytes(lh.name);
    const cent = new Uint8Array(46 + nameBytes.length);
    const view = new DataView(cent.buffer);
    let p=0;
    view.setUint32(p,0x02014b50,true); p+=4; // central signature
    view.setUint16(p,20,true); p+=2; // ver made
    view.setUint16(p,20,true); p+=2; // ver needed
    view.setUint16(p,0,true); p+=2; // flags
    view.setUint16(p,0,true); p+=2; // method
    view.setUint16(p,0,true); p+=2; // mtime
    view.setUint16(p,0,true); p+=2; // mdate
    view.setUint32(p,lh.crc,true); p+=4;
    view.setUint32(p,lh.compSize,true); p+=4;
    view.setUint32(p,lh.uncompSize,true); p+=4;
    view.setUint16(p,nameBytes.length,true); p+=2;
    view.setUint16(p,0,true); p+=2; // extra len
    view.setUint16(p,0,true); p+=2; // comment len
    view.setUint16(p,0,true); p+=2; // disk
    view.setUint16(p,0,true); p+=2; // int attr
    view.setUint32(p,0,true); p+=4; // ext attr
    view.setUint32(p,lh.offset,true); p+=4; // rel offset
    cent.set(nameBytes,46);
    chunks.push(cent);
    offset += cent.length;
  }
  const centralEnd = offset;
  const centralSize = centralEnd - centralStart;
  const eocd = new Uint8Array(22);
  const v = new DataView(eocd.buffer);
  let q=0;
  v.setUint32(q,0x06054b50,true); q+=4;
  v.setUint16(q,0,true); q+=2; // disk
  v.setUint16(q,0,true); q+=2; // disk with start
  v.setUint16(q,localHeaders.length,true); q+=2; // total this disk
  v.setUint16(q,localHeaders.length,true); q+=2; // total
  v.setUint32(q,centralSize,true); q+=4;
  v.setUint32(q,centralStart,true); q+=4;
  v.setUint16(q,0,true); q+=2; // comment len
  chunks.push(eocd);
  // concatenate
  const totalLen = chunks.reduce((s,c)=>s + c.length,0);
  const out = new Uint8Array(totalLen);
  let pos=0; for(const c of chunks){ out.set(c,pos); pos+=c.length; }
  return out;
}

// Handlers & UI wiring
function updateControls(){
  const disabled = !AppState.char;
  // primary ZIP button: mirror disabled property and ARIA state
  el('dl-all').disabled = disabled;
  el('dl-all').setAttribute('aria-disabled', disabled ? 'true' : 'false');
  // per-size links: set aria-disabled and manage keyboard focusability
  ['dl-16','dl-32','dl-48','dl-512'].forEach(id=>{
    const node = el(id);
    node.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    if(disabled){ node.setAttribute('tabindex','-1'); } else { node.setAttribute('tabindex','0'); }
  });
}

function updateSnippet(){
  const lines = RenderConfig.EXPORT_SIZES.map(s=>`<link rel="icon" type="image/png" sizes="${s}x${s}" href="/favicon-${s}x${s}.png">`);
  el('html-snippet').textContent = lines.join('\n');
}

async function handlePerSizeDownload(size){
  if(!AppState.char) return;
      const pixelPerfect = el('pixel-perfect') ? el('pixel-perfect').checked : false;
    const scale = el('pp-scale') ? parseInt(el('pp-scale').value,10) : 4;
    const map = await exportPngs(AppState.char, AppState.bgColor, AppState.fgColor, {pixelPerfect, scale});
    const blob = map.get(size);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download = `favicon-${size}x${size}.png`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

async function handleDownloadAll(){
  if(!AppState.char) return;
  const pixelPerfect = el('pixel-perfect') ? el('pixel-perfect').checked : false;
  const scale = el('pp-scale') ? parseInt(el('pp-scale').value,10) : 4;
  const map = await exportPngs(AppState.char, AppState.bgColor, AppState.fgColor, {pixelPerfect, scale});
  const fileMap = new Map();
  for(const [size, blob] of map.entries()){
    const arr = new Uint8Array(await blob.arrayBuffer());
    fileMap.set(`favicon-${size}x${size}.png`, arr);
  }
  const zipBytes = buildZip(fileMap);
  const zipBlob = new Blob([zipBytes], {type:'application/zip'});
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a'); a.href=url; a.download = 'favicons.zip'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

async function copySnippet(){
  const text = el('html-snippet').textContent;
  try{ await navigator.clipboard.writeText(text); const b = el('copy-snippet'); const orig = b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=orig,1500);}catch(e){ alert('Copy failed: '+e); }
}

function onInputChange(e){
  const val = e.target.value || '';
  const first = firstGrapheme(val);
  if(first !== val){ e.target.value = first; }
  AppState.char = first;
  renderCharToCanvas(document.getElementById('preview'), AppState.char || ' ', AppState.bgColor, AppState.fgColor);
  updateControls(); updateSnippet();
}

function init(){
  // wire elements
  el('char-input').addEventListener('input', onInputChange);
  el('bg-color').addEventListener('input', e=>{ AppState.bgColor = e.target.value; document.getElementById('canvas-wrapper').classList.toggle('is-transparent', AppState.bgColor===null); renderCharToCanvas(el('preview'), AppState.char||' ', AppState.bgColor, AppState.fgColor); updateSnippet(); });
  el('bg-transparent').addEventListener('click', ()=>{ AppState.bgColor = null; document.getElementById('canvas-wrapper').classList.add('is-transparent'); renderCharToCanvas(el('preview'), AppState.char||' ', AppState.bgColor, AppState.fgColor); updateSnippet(); });
  el('fg-color').addEventListener('input', e=>{ AppState.fgColor = e.target.value; renderCharToCanvas(el('preview'), AppState.char||' ', AppState.bgColor, AppState.fgColor); updateSnippet(); });
  el('dl-16').addEventListener('click', ()=>handlePerSizeDownload(16));
  el('dl-32').addEventListener('click', ()=>handlePerSizeDownload(32));
  el('dl-48').addEventListener('click', ()=>handlePerSizeDownload(48));
  el('dl-512').addEventListener('click', ()=>handlePerSizeDownload(512));
  el('dl-all').addEventListener('click', handleDownloadAll);
  el('copy-snippet').addEventListener('click', copySnippet);
  // normalize preview canvas for device pixel ratio to reduce blurriness
  const preview = el('preview');
  normalizeCanvasForDPR(preview, RenderConfig.PREVIEW_SIZE);
  // initial render
  renderCharToCanvas(preview, ' ', AppState.bgColor, AppState.fgColor);
  updateSnippet(); updateControls();
}

window.addEventListener('DOMContentLoaded', init);