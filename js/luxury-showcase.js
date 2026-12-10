(() => {
  const section = document.querySelector('.luxury-showcase');
  if (!section) return;
  const video = section.querySelector('.luxury-showcase__video');
  video.defaultMuted = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else { const bounds = video.getBoundingClientRect(); if (bounds.bottom > 0 && bounds.top < innerHeight) video.play().catch(() => {}); }
  });
  video.muted = true;
  const videoObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !document.hidden) video.play().catch(() => {});
    else if (document.fullscreenElement !== video && !video.webkitDisplayingFullscreen) video.pause();
  }, { rootMargin: '200px 0px', threshold: 0.1 });
  videoObserver.observe(video);
  const videoDialog = section.querySelector('.luxury-video-viewer');
  const videoCard = video.parentElement;
  function openVideoPlayer() {
    videoDialog.showModal();
    videoDialog.append(video);
    video.controls = true;
    video.play().catch(() => {});
  }
  videoDialog.querySelector('button').addEventListener('click', () => videoDialog.close());
  videoDialog.addEventListener('close', () => {
    videoCard.prepend(video);
    video.controls = false;
    video.play().catch(() => {});
    video.focus({preventScroll: true});
  });
  video.addEventListener('click', async () => {
    if (videoDialog.open || document.fullscreenElement === video || video.webkitDisplayingFullscreen) return;
    video.controls = true;
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else openVideoPlayer();
    } catch (_) { openVideoPlayer(); }
  });
  video.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      video.click();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement !== video) video.controls = false;
  });
  video.addEventListener('webkitendfullscreen', () => { video.controls = false; });
  const descriptions = [
    'Amaltas luxury leather menu, arched front cover',
    'Amaltas menu, open illustrated inner cover',
    'Amaltas menu, opened and held in both hands',
    'Amaltas menu, embossed logo and floral artwork detail',
    'Amaltas menu, leather back cover',
    'Amaltas menu, leather binding detail'
  ];
  const photo = section.querySelector('#luxury-showcase-photo');
  const imageButton = section.querySelector('.luxury-showcase__image-button');
  const photoStage = section.querySelector('.luxury-showcase__photo-stage');
  const thumbs = section.querySelector('.luxury-showcase__thumbs');
  const dialog = section.querySelector('.luxury-viewer');
  const stage = dialog.querySelector('.luxury-viewer__stage');
  const enlarged = stage.querySelector('img');
  const reset = dialog.querySelector('[data-viewer="reset"]');
  let index = 0, scale = 1, x = 0, y = 0, oldOverflow = '';
  const pointers = new Map();
  const source = (i) => `images/Luxury-Dine-in-Menu${i + 1}.webp`;
  function paint() {
    const fit = Math.min(stage.clientWidth / (enlarged.naturalWidth || 1), stage.clientHeight / (enlarged.naturalHeight || 1));
    const maxX = Math.max(0, ((enlarged.naturalWidth || 1) * fit * scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, ((enlarged.naturalHeight || 1) * fit * scale - stage.clientHeight) / 2);
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
    enlarged.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    reset.textContent = `${Math.round(scale * 100)}%`;
  }
  function zoom(value) { scale = Math.max(1, Math.min(5, value)); paint(); }
  function select(next) {
    index = (next + descriptions.length) % descriptions.length;
    photo.src = source(index);
    photo.alt = descriptions[index];
    photoStage.style.setProperty('--stage-image', `url("${source(index)}")`);
    [...thumbs.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (dialog.open) {
      enlarged.src = source(index);
      enlarged.alt = descriptions[index];
      dialog.querySelector('.luxury-viewer__count').textContent = `${index + 1} / ${descriptions.length}`;
      scale = 1; x = 0; y = 0; paint();
    }
  }
  descriptions.forEach((description, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `View photo ${i + 1}: ${description}`);
    button.setAttribute('aria-pressed', String(i === index));
    const image = document.createElement('img');
    image.src = source(i); image.alt = ''; image.loading = 'lazy';
    button.append(image); button.addEventListener('click', () => select(i)); thumbs.append(button);
  });
  section.querySelector('.luxury-showcase__slide--prev').addEventListener('click', () => select(index - 1));
  section.querySelector('.luxury-showcase__slide--next').addEventListener('click', () => select(index + 1));
  let swipeStart = null, suppressClick = false;
  imageButton.addEventListener('pointerdown', (event) => {
    swipeStart = { x: event.clientX, y: event.clientY };
    imageButton.setPointerCapture(event.pointerId);
  });
  imageButton.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      suppressClick = true;
      select(index + (dx < 0 ? 1 : -1));
      setTimeout(() => { suppressClick = false; }, 400);
    }
  });
  imageButton.addEventListener('pointercancel', () => { swipeStart = null; });
  imageButton.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      select(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  imageButton.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    oldOverflow = document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow = 'hidden'; select(index);
    dialog.querySelector('[data-viewer="close"]').focus();
  });
  dialog.addEventListener('close', () => { document.body.style.overflow = oldOverflow; pointers.clear(); imageButton.focus({preventScroll: true}); });
  dialog.addEventListener('click', (event) => {
    const action = event.target.closest('[data-viewer]')?.dataset.viewer;
    if (action === 'close') dialog.close();
    if (action === 'next') select(index + 1);
    if (action === 'prev') select(index - 1);
    if (action === 'in') zoom(scale + 0.5);
    if (action === 'out') zoom(scale - 0.5);
    if (action === 'reset') { x = 0; y = 0; zoom(1); }
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); select(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); select(index - 1); }
    if (event.key === '+' || event.key === '=') zoom(scale + 0.5);
    if (event.key === '-') zoom(scale - 0.5);
  });
  const distance = () => { const p = [...pointers.values()]; return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
  stage.addEventListener('pointerdown', (event) => { stage.setPointerCapture(event.pointerId); pointers.set(event.pointerId, {x: event.clientX, y: event.clientY}); });
  stage.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = distance();
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
    if (pointers.size > 1 && before) zoom(scale * distance() / before);
    else { x += event.clientX - previous.x; y += event.clientY - previous.y; paint(); }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => stage.addEventListener(type, event => pointers.delete(event.pointerId)));
  stage.addEventListener('wheel', event => { event.preventDefault(); zoom(scale + (event.deltaY < 0 ? 0.2 : -0.2)); }, {passive: false});
  stage.addEventListener('dblclick', () => zoom(scale > 1 ? 1 : 2));
  enlarged.addEventListener('load', paint);
  window.addEventListener('resize', () => { if (dialog.open) paint(); });
})();
