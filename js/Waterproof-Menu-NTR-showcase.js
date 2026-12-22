(() => {
  const showcase = document.querySelector('[data-waterproof-showcase]');
  if (!showcase) return;

  const village = { name: 'Taste of Village', photoStem: 'Waterproof-Menu-NTRR-', videoSrc: 'video/Taste of Village Menu Edit-compressed.mp4' };
  const roma = { name: 'Pizza Le Roma', photoStem: 'Waterproof-Menu-NTR', videoSrc: 'video/Pizza Le Roma Menu Edit v2-compressed.mp4' };
  const photos = [
    [village, 1, 'Front cover'], [village, 2, 'Angled open view'],
    [village, 3, 'Front cover in hand'], [village, 4, 'Table presentation'],
    [village, 5, 'Inside spread'], [village, 6, 'Back cover in hand'],
    [village, 7, 'Back cover'],
    [roma, 1, 'Front cover'], [roma, 2, 'Angled open view'],
    [roma, 3, 'Front cover in hand'], [roma, 4, 'Inside spread'],
    [roma, 5, 'Back cover'], [roma, 6, 'Back cover in hand']
  ].map(([menu, number, caption]) => ({
    menu, src: 'images/' + menu.photoStem + number + '.webp', caption
  }));

  const video = showcase.querySelector('video');
  const photoButton = showcase.querySelector('[data-photo-open]');
  const photo = photoButton.querySelector('img');
  const thumbs = showcase.querySelector('[data-photo-thumbs]');
  const photoCaption = showcase.querySelector('[data-photo-caption]');
  const photoCount = showcase.querySelector('[data-photo-count]');
  const viewer = showcase.querySelector('dialog');
  const viewerPhoto = viewer.querySelector('img');
  const viewerCount = viewer.querySelector('[data-viewer-count]');
  let index = 0;
  let playingMenu = village;

  function play() {
    video.muted = true;
    // Native controls remain available if the browser requires a tap to play.
    video.play().catch(() => {});
  }

  function selectPhoto(nextIndex) {
    index = (nextIndex + photos.length) % photos.length;
    const { menu, src, caption } = photos[index];
    const description = menu.name + ' · ' + caption;
    const count = (index + 1) + ' / ' + photos.length;
    photo.src = src;
    photo.alt = description;
    photoButton.setAttribute('aria-label', 'Enlarge ' + description);
    photoCaption.textContent = description;
    photoCount.textContent = count;
    Array.from(thumbs.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
    });
    const activeThumb = thumbs.children[index];
    const offset = activeThumb.getBoundingClientRect().left - thumbs.getBoundingClientRect().left;
    if (offset < 0 || offset + activeThumb.offsetWidth > thumbs.clientWidth) {
      thumbs.scrollLeft += offset - (thumbs.clientWidth - activeThumb.offsetWidth) / 2;
    }
    if (viewer.open) {
      viewerPhoto.src = src;
      viewerPhoto.alt = description;
      viewerCount.textContent = count;
    }
    if (menu !== playingMenu) {
      playingMenu = menu;
      video.poster = 'images/' + menu.photoStem + '1.webp';
      video.setAttribute('aria-label', menu.name + ' menu video');
      video.src = menu.videoSrc;
      play();
    }
  }

  photos.forEach(({ menu, caption, src }, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ntr-showcase__thumb';
    button.setAttribute('aria-label', 'View ' + menu.name + ' ' + caption.toLowerCase());
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.src = src;
    button.append(image);
    button.addEventListener('click', () => selectPhoto(i));
    thumbs.append(button);
  });
  selectPhoto(0);

  showcase.querySelectorAll('[data-photo-prev], [data-viewer-prev]').forEach(button =>
    button.addEventListener('click', () => selectPhoto(index - 1)));
  showcase.querySelectorAll('[data-photo-next], [data-viewer-next]').forEach(button =>
    button.addEventListener('click', () => selectPhoto(index + 1)));

  let touchStart;
  let lastSwipe = 0;
  photoButton.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  photoButton.addEventListener('touchend', event => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    lastSwipe = Date.now();
    selectPhoto(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  photoButton.addEventListener('click', () => {
    if (Date.now() - lastSwipe < 450) return;
    viewerPhoto.src = photo.src;
    viewerPhoto.alt = photo.alt;
    viewerCount.textContent = photoCount.textContent;
    viewer.showModal();
  });
  viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') selectPhoto(index - 1);
    if (event.key === 'ArrowRight') selectPhoto(index + 1);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) play();
      else video.pause();
    }, { threshold: 0.05 }).observe(video);
  } else {
    play();
  }
})();
