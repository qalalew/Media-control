const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('agape.' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('agape.' + k, JSON.stringify(v)); }
};

/* ================= State ================= */
let items = store.get('items', [
  { id: 1, type: 'song', title: 'Sample Song', text: 'Line one of verse one\nLine two of verse one\n\nLine one of chorus\nLine two of chorus' },
  { id: 2, type: 'scripture', title: 'John 3:16', text: 'For God so loved the world, that he gave his only begotten Son, that whoever believes in him should not perish, but have eternal life.' }
]);
let currentItem = null;     // item being shown in slide grid
let slideIdx = -1;          // selected slide in current item
let liveSlide = null;       // {itemId, idx}
let flags = { logo: false, black: false };
let mediaFiles = store.get('mediaFiles', []);
let mediaFolder = store.get('mediaFolder', null);

const send = (m) => Sync.send(m);
const slidesOf = (it) => it.text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);

/* ================= Service plan ================= */
function renderItems() {
  const box = $('items'); box.innerHTML = '';
  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'item' + (currentItem && currentItem.id === it.id ? ' active' : '');
    d.innerHTML = '<span></span><small></small>';
    d.firstChild.textContent = it.title || '(untitled)';
    d.lastChild.textContent = it.type + ' · ' + slidesOf(it).length;
    d.onclick = () => selectItem(it.id);
    d.ondblclick = () => openEditor(it);
    box.appendChild(d);
  });
}
function selectItem(id) {
  currentItem = items.find(i => i.id === id) || null;
  slideIdx = -1;
  $('editor').classList.add('hidden');
  $('quickSlideBox').classList.add('hidden');
  renderItems(); renderSlides();
}
function renderSlides() {
  const box = $('slides'); box.innerHTML = '';
  $('slidesHint').classList.toggle('hidden', !!currentItem);
  const hasItem = !!currentItem;
  $('btnEditItem').classList.toggle('hidden', !hasItem);
  $('btnAddSlide').classList.toggle('hidden', !hasItem);
  if (!hasItem) {
    $('slidesTitle').textContent = 'Slides';
    $('quickSlideBox').classList.add('hidden');
    return;
  }
  $('slidesTitle').textContent = currentItem.title;
  slidesOf(currentItem).forEach((txt, i) => {
    const d = document.createElement('div');
    const isLive = liveSlide && liveSlide.itemId === currentItem.id && liveSlide.idx === i;
    d.className = 'slide' + (i === slideIdx ? ' sel' : '') + (isLive ? ' live' : '');
    d.textContent = txt;
    const n = document.createElement('span'); n.className = 'n'; n.textContent = i + 1; d.appendChild(n);
    d.onclick = () => goSlide(i);
    box.appendChild(d);
  });
  // Append + Add Slide card at the end
  const addCard = document.createElement('div');
  addCard.className = 'slide add-slide-card';
  addCard.innerHTML = '<span style="font-size:24px;line-height:1;margin-bottom:4px">+</span><span>Add Slide</span>';
  addCard.title = 'Add another slide to this item';
  addCard.onclick = openQuickSlide;
  box.appendChild(addCard);
}
function goSlide(i) {
  if (!currentItem) return;
  const list = slidesOf(currentItem);
  if (i < 0 || i >= list.length) return;
  slideIdx = i;
  liveSlide = { itemId: currentItem.id, idx: i };
  const ref = (currentItem.type === 'scripture' || currentItem.type === 'sermon') ? currentItem.title : '';
  send({ type: 'slide', text: list[i], ref });
  $('preview').textContent = list[i];
  setLive(currentItem.title + ' · ' + (i + 1) + '/' + list.length);
  renderSlides();
}
function nextSlide() {
  if (!currentItem) return;
  const n = slidesOf(currentItem).length;
  if (slideIdx + 1 < n) {
    goSlide(slideIdx + 1);
  } else {
    // End of current item
    const k = items.findIndex(i => i.id === currentItem.id);
    if (k + 1 < items.length) {
      const nextItem = items[k + 1];
      // Guard: Do not auto-advance from song into sermon, scripture, or announcement
      const isCurrentSong = currentItem.type === 'song';
      const isNextNonSong = ['sermon', 'scripture', 'announcement'].includes(nextItem.type);
      if (isCurrentSong && isNextNonSong) {
        return; // Safely hold at the end of the song
      }
      selectItem(nextItem.id);
      goSlide(0);
    }
  }
}
function prevSlide() { if (slideIdx > 0) goSlide(slideIdx - 1); }
function clearText() {
  send({ type: 'slide-clear' }); liveSlide = null; $('preview').textContent = ''; setLive(null); renderSlides();
}
function setLive(txt) {
  const p = $('liveStatus'); p.textContent = txt || 'Idle'; p.classList.toggle('live', !!txt);
}

/* ================= Editor & Slide Creation ================= */
function updateEditorSlideCount() {
  const count = slidesOf({ text: $('edText').value }).length;
  $('edSlideCount').textContent = count + ' slide' + (count === 1 ? '' : 's');
}

let editing = null;
function openEditor(it) {
  $('quickSlideBox').classList.add('hidden');
  editing = it || { id: Date.now(), type: 'song', title: '', text: '', isNew: true };
  $('edTitle').value = editing.title; $('edType').value = editing.type; $('edText').value = editing.text;
  updateEditorSlideCount();
  $('editor').classList.remove('hidden');
  $('edTitle').focus();
}

$('edText').oninput = updateEditorSlideCount;
$('btnInsertSlideBreak').onclick = () => {
  const area = $('edText');
  const start = area.selectionStart, end = area.selectionEnd;
  const val = area.value;
  area.value = val.substring(0, start) + '\n\n' + val.substring(end);
  area.selectionStart = area.selectionEnd = start + 2;
  area.focus();
  updateEditorSlideCount();
};

function openQuickSlide() {
  if (!currentItem) return;
  $('editor').classList.add('hidden');
  $('quickSlideBox').classList.remove('hidden');
  $('quickSlideText').value = '';
  $('quickSlideText').focus();
}

function saveQuickSlide() {
  if (!currentItem) return;
  const txt = $('quickSlideText').value.trim();
  if (!txt) return;
  currentItem.text = (currentItem.text ? currentItem.text.trim() + '\n\n' : '') + txt;
  store.set('items', items);
  $('quickSlideBox').classList.add('hidden');
  renderItems();
  renderSlides();
  goSlide(slidesOf(currentItem).length - 1);
}

$('btnEditItem').onclick = () => { if (currentItem) openEditor(currentItem); };
$('btnAddSlide').onclick = openQuickSlide;
$('btnCancelQuickSlide').onclick = () => $('quickSlideBox').classList.add('hidden');
$('btnSaveQuickSlide').onclick = saveQuickSlide;
$('quickSlideText').addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'Enter') saveQuickSlide();
});

$('btnNewItem').onclick = () => openEditor(null);
$('edCancel').onclick = () => $('editor').classList.add('hidden');
$('edSave').onclick = () => {
  editing.title = $('edTitle').value.trim(); editing.type = $('edType').value; editing.text = $('edText').value;
  if (editing.isNew) { delete editing.isNew; items.push(editing); }
  store.set('items', items);
  currentItem = editing; slideIdx = -1;
  $('editor').classList.add('hidden');
  renderItems(); renderSlides();
};
$('edDelete').onclick = () => {
  if (!editing || editing.isNew) return $('editor').classList.add('hidden');
  if (!confirm('Delete "' + editing.title + '"?')) return;
  items = items.filter(i => i.id !== editing.id); store.set('items', items);
  if (currentItem && currentItem.id === editing.id) currentItem = null;
  $('editor').classList.add('hidden'); renderItems(); renderSlides();
};
$('btnNext').onclick = nextSlide;
$('btnPrev').onclick = prevSlide;

/* export / import service plan */
$('btnExport').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }));
  a.download = 'agape-service-plan.json'; a.click();
};
$('btnImport').onclick = () => $('importFile').click();
$('importFile').onchange = async (e) => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (Array.isArray(data)) { items = data.map((d, i) => ({ id: Date.now() + i, type: d.type || 'song', title: d.title || '', text: d.text || '' })); store.set('items', items); currentItem = null; renderItems(); renderSlides(); }
  } catch { alert('Could not read that file.'); }
};

/* ================= Top bar toggles ================= */
function setLogo(on) { flags.logo = on; send({ type: 'logo', on }); $('btnLogo').classList.toggle('on', on); }
function setBlack(on) { flags.black = on; send({ type: 'black', on }); $('btnBlack').classList.toggle('on', on); }
$('btnLogo').onclick = () => setLogo(!flags.logo);
$('btnBlack').onclick = () => setBlack(!flags.black);
$('btnClear').onclick = clearText;
$('btnFs').onclick = () => window.agape && window.agape.toggleProjectorFullscreen();

/* ================= Lower third ================= */
$('btnLower').onclick = () => {
  const t = $('adhoc').value.trim(); if (!t) return;
  send({ type: 'lower', text: t, seconds: +$('adhocSecs').value });
};
$('btnLowerHide').onclick = () => send({ type: 'lower-clear' });
$('adhoc').addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'Enter') $('btnLower').click(); });

/* ================= Timer ================= */
let timer = { mode: 'down', seconds: 0, running: false };
function fmt(s) { const a = Math.abs(s); const m = Math.floor(a / 60), r = a % 60; return (s < 0 ? '-' : '') + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'); }
function drawTimer() {
  const el = $('timerDisplay'); el.textContent = fmt(timer.seconds);
  el.classList.toggle('warn', timer.mode === 'down' && timer.seconds <= 120 && timer.seconds > 0);
  el.classList.toggle('over', timer.mode === 'down' && timer.seconds <= 0);
}
function startTimer(mode) { timer.mode = mode; timer.seconds = mode === 'down' ? Math.round((+$('timerMin').value || 0) * 60) : 0; timer.running = true; $('tToggle').textContent = 'Pause'; drawTimer(); }
$('tDown').onclick = () => startTimer('down');
$('tUp').onclick = () => startTimer('up');
$('tToggle').onclick = () => { timer.running = !timer.running; $('tToggle').textContent = timer.running ? 'Pause' : 'Resume'; };
$('tReset').onclick = () => { timer.running = false; timer.seconds = timer.mode === 'down' ? Math.round((+$('timerMin').value || 0) * 60) : 0; $('tToggle').textContent = 'Resume'; drawTimer(); };
setInterval(() => { if (timer.running) { timer.seconds += timer.mode === 'down' ? -1 : 1; drawTimer(); } }, 1000);
drawTimer();

/* ================= Media library ================= */
function renderMedia() {
  const q = $('mediaSearch').value.toLowerCase();
  const box = $('mediaList'); box.innerHTML = '';
  mediaFiles.filter(f => f.name.toLowerCase().includes(q)).forEach(f => {
    const d = document.createElement('div'); d.className = 'media-item';
    d.innerHTML = '<span class="tag"></span><span class="nm"></span>';
    d.children[0].textContent = f.kind; d.children[1].textContent = f.name; d.children[1].title = f.folder + '/' + f.name;
    const play = document.createElement('button'); play.textContent = '▶'; play.title = 'Play on projector';
    play.onclick = () => playMedia(f);
    d.appendChild(play);
    if (f.kind === 'video') {
      const bg = document.createElement('button'); bg.textContent = '▦'; bg.title = 'Use as looping background';
      bg.onclick = () => send({ type: 'background', bgType: 'video', url: f.url });
      d.appendChild(bg);
    }
    box.appendChild(d);
  });
  if (!mediaFiles.length) box.innerHTML = '<p style="color:var(--muted)">No media yet. Choose a folder with your worship tracks and background loops.</p>';
}
function playMedia(f) {
  send({ type: 'media-load', kind: f.kind, url: f.url, loop: $('mLoop').checked, volume: +$('mVol').value, fadeIn: +$('mFade').value });
  $('mediaNow').textContent = '▶ ' + f.name;
}
$('btnFolder').onclick = async () => {
  if (!window.agape) return alert('Folder scanning works in the desktop (Electron) app.');
  const r = await window.agape.pickMediaFolder(); if (!r) return;
  mediaFolder = r.folder; mediaFiles = r.files; store.set('mediaFolder', mediaFolder); store.set('mediaFiles', mediaFiles); renderMedia();
};
$('btnRescan').onclick = async () => {
  if (!window.agape || !mediaFolder) return;
  const r = await window.agape.rescanFolder(mediaFolder); mediaFiles = r.files; store.set('mediaFiles', mediaFiles); renderMedia();
};
$('mediaSearch').oninput = renderMedia;
$('mToggle').onclick = () => send({ type: 'media-toggle' });
$('mStop').onclick = () => { send({ type: 'media-stop', fade: +$('mFade').value }); $('mediaNow').textContent = 'Nothing playing'; };
$('mVol').oninput = (e) => send({ type: 'media-volume', v: +e.target.value });
$('mLoop').onchange = (e) => send({ type: 'media-loop', on: e.target.checked });
let seeking = false, mediaDur = 0;
$('mSeek').onpointerdown = () => seeking = true;
$('mSeek').onchange = (e) => { send({ type: 'media-seek', t: (+e.target.value / 100) * mediaDur }); seeking = false; };

/* ================= Look / theme ================= */
function applyTheme() {
  const t = { type: 'theme', color: $('lkColor').value, font: $('lkFont').value };
  store.set('theme', { color: t.color, font: t.font, bg: $('lkBg').value });
  send(t);
}
$('lkColor').oninput = applyTheme;
$('lkFont').onchange = applyTheme;
$('lkBgApply').onclick = () => { send({ type: 'background', bgType: 'color', color: $('lkBg').value }); applyTheme(); };
document.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
  const p = { classic: ['#ffffff', '#000000'], gold: ['#f3e9c6', '#0d1b3d'], warm: ['#fff4dc', '#4a0f1a'] }[b.dataset.preset];
  $('lkColor').value = p[0]; $('lkBg').value = p[1]; $('lkBgApply').click();
});
$('lgApply').onclick = () => { send({ type: 'logo-config', name: $('lgName').value, sub: $('lgSub').value }); store.set('logo', { name: $('lgName').value, sub: $('lgSub').value }); };
$('lgImage').onclick = async () => { if (!window.agape) return; const url = await window.agape.pickLogo(); if (url) { store.set('logoImage', url); send({ type: 'logo-config', imageUrl: url }); } };

function pushAllSettings() {
  const th = store.get('theme', null);
  if (th) { $('lkColor').value = th.color; $('lkBg').value = th.bg; $('lkFont').value = th.font; send({ type: 'background', bgType: 'color', color: th.bg }); send({ type: 'theme', color: th.color, font: th.font }); }
  const lg = store.get('logo', null);
  if (lg) { $('lgName').value = lg.name; $('lgSub').value = lg.sub; send({ type: 'logo-config', name: lg.name, sub: lg.sub }); }
  const li = store.get('logoImage', null); if (li) send({ type: 'logo-config', imageUrl: li });
}

/* ================= Messages from projector ================= */
Sync.on((m) => {
  if (m.type === 'projector-ready') { $('projStatus').textContent = 'Projector: connected'; $('projStatus').style.color = 'var(--ok)'; pushAllSettings(); }
  if (m.type === 'media-status') {
    mediaDur = m.d || 0;
    if (!seeking && mediaDur) $('mSeek').value = (m.t / mediaDur) * 100;
  }
});

/* ================= Tabs & hotkeys ================= */
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('active', x === b));
  ['live', 'media', 'look'].forEach(t => $('tab-' + t).classList.toggle('hidden', t !== b.dataset.tab));
});
document.addEventListener('keydown', (e) => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); nextSlide(); }
  else if (e.key === 'ArrowLeft') prevSlide();
  else if (e.key.toLowerCase() === 'b') setBlack(!flags.black);
  else if (e.key.toLowerCase() === 'l') setLogo(!flags.logo);
  else if (e.key.toLowerCase() === 'c') clearText();
});

/* ================= Resizable Columns ================= */
function initResizableColumns() {
  const colLeft = $('colLeft');
  const colRight = $('colRight');
  const resizerLeft = $('resizerLeft');
  const resizerRight = $('resizerRight');
  if (!colLeft || !colRight || !resizerLeft || !resizerRight) return;

  const saved = store.get('colWidths', { left: 300, right: 340 });
  if (saved.left) colLeft.style.width = saved.left + 'px';
  if (saved.right) colRight.style.width = saved.right + 'px';

  let activeResizer = null;
  let startX = 0, startW = 0;

  resizerLeft.addEventListener('mousedown', (e) => {
    activeResizer = 'left';
    startX = e.clientX;
    startW = colLeft.getBoundingClientRect().width;
    resizerLeft.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });

  resizerRight.addEventListener('mousedown', (e) => {
    activeResizer = 'right';
    startX = e.clientX;
    startW = colRight.getBoundingClientRect().width;
    resizerRight.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!activeResizer) return;
    if (activeResizer === 'left') {
      const dx = e.clientX - startX;
      const newW = Math.max(180, Math.min(600, startW + dx));
      colLeft.style.width = newW + 'px';
    } else if (activeResizer === 'right') {
      const dx = startX - e.clientX;
      const newW = Math.max(220, Math.min(650, startW + dx));
      colRight.style.width = newW + 'px';
    }
  });

  window.addEventListener('mouseup', () => {
    if (activeResizer) {
      activeResizer = null;
      resizerLeft.classList.remove('dragging');
      resizerRight.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      store.set('colWidths', {
        left: parseInt(colLeft.style.width) || 300,
        right: parseInt(colRight.style.width) || 340
      });
    }
  });

  resizerLeft.addEventListener('dblclick', () => {
    colLeft.style.width = '300px';
    store.set('colWidths', { left: 300, right: parseInt(colRight.style.width) || 340 });
  });
  resizerRight.addEventListener('dblclick', () => {
    colRight.style.width = '340px';
    store.set('colWidths', { left: parseInt(colLeft.style.width) || 300, right: 340 });
  });
}

/* ================= Init ================= */
initResizableColumns();
renderItems(); renderSlides(); renderMedia();
if (window.agape) window.agape.displayInfo().then(d => { if (d.count < 2) { $('projStatus').title = 'Only one display detected – projector opens in a window'; } });
setTimeout(pushAllSettings, 800);
