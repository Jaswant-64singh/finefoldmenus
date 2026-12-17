(() => {
    const section = document.querySelector('.mdf-showcase');
    if (!section) return;

    const video = section.querySelector('.mdf-showcase__video');
    video.defaultMuted = true;
    video.muted = true;
    const playVideo = () => video.play().catch(() => {});
    const videoObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !document.hidden) playVideo();
        else if (document.fullscreenElement !== video && !video.webkitDisplayingFullscreen) video.pause();
    }, { rootMargin: '160px 0px', threshold: .05 });
    videoObserver.observe(video);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) video.pause();
        else if (video.getBoundingClientRect().top < innerHeight && video.getBoundingClientRect().bottom > 0) playVideo();
    });
    const expandVideo = async () => {
        if (document.fullscreenElement === video || video.webkitDisplayingFullscreen) return;
        video.controls = true;
        try {
            if (video.requestFullscreen) await video.requestFullscreen();
            else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
            else video.controls = false;
        } catch (_) { video.controls = false; }
    };
    video.addEventListener('click', expandVideo);
    video.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); expandVideo(); }
    });
    document.addEventListener('fullscreenchange', () => {
        if (document.fullscreenElement !== video) video.controls = false;
    });
    video.addEventListener('webkitendfullscreen', () => { video.controls = false; });

    const slides = [
        { src: 'images/MDF-Series-Menu-02.webp', alt: 'The Red Door MDF menu, front cover on marble table' },
        { src: 'images/MDF-Series-Menu-03.webp', alt: 'The Red Door MDF menu, front cover with warm table styling' },
        { src: 'images/MDF-Series-Menu-04.webp', alt: 'The Red Door MDF menu, double-door cover opening view' },
        { src: 'images/MDF-Series-Menu-05.webp', alt: 'The Red Door MDF menu, wooden back board and riveted spine' },
        { src: 'images/MDF-Series-Menu-06.webp', alt: 'The Red Door MDF menu, textured side binding and brass clasp detail' },
        { src: 'images/MDF-Series-Menu-07.webp', alt: 'The Red Door MDF menu, upright front presentation' },
        { src: 'images/MDF-Series-Menu-01.webp', alt: 'The Red Door MDF menu, brass clasp hardware close-up' }
    ];
    const descriptions = slides.map(s => s.alt);
    const source = index => slides[index].src;
    const stage = section.querySelector('.mdf-showcase__stage');
    const photoButton = section.querySelector('.mdf-showcase__photo');
    const photo = photoButton.querySelector('img');
    const rail = section.querySelector('.mdf-showcase__rail');
    const viewer = section.querySelector('.mdf-showcase__viewer');
    const viewerStage = viewer.querySelector('.mdf-showcase__viewer-stage');
    const enlarged = viewerStage.querySelector('img');
    const zoomLabel = viewer.querySelector('[data-action="reset"]');
    let index = 0, scale = 1, x = 0, y = 0, swipeStart = null, suppressClick = false;
    const pointers = new Map();

    function paint() {
        const fit = Math.min(viewerStage.clientWidth / (enlarged.naturalWidth || 1), viewerStage.clientHeight / (enlarged.naturalHeight || 1));
        const maxX = Math.max(0, ((enlarged.naturalWidth || 1) * fit * scale - viewerStage.clientWidth) / 2);
        const maxY = Math.max(0, ((enlarged.naturalHeight || 1) * fit * scale - viewerStage.clientHeight) / 2);
        x = Math.max(-maxX, Math.min(maxX, x));
        y = Math.max(-maxY, Math.min(maxY, y));
        enlarged.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
        zoomLabel.textContent = `${Math.round(scale * 100)}%`;
    }
    function zoom(next) { scale = Math.max(1, Math.min(5, next)); paint(); }
    function select(next) {
        index = (next + descriptions.length) % descriptions.length;
        photo.src = source(index);
        photo.alt = descriptions[index];
        stage.style.setProperty('--mdf-stage-image', `url("${source(index)}")`);
        [...rail.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
        if (viewer.open) {
            enlarged.src = source(index);
            enlarged.alt = descriptions[index];
            viewer.querySelector('.mdf-showcase__count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(descriptions.length).padStart(2, '0')}`;
            scale = 1; x = 0; y = 0; paint();
        }
    }
    descriptions.forEach((description, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `View photo ${i + 1}: ${description}`);
        const image = document.createElement('img');
        image.src = source(i);
        image.alt = '';
        image.loading = 'lazy';
        button.append(image);
        button.addEventListener('click', () => select(i));
        rail.append(button);
    });
    select(0);
    section.querySelector('.mdf-showcase__arrow--prev').addEventListener('click', () => select(index - 1));
    section.querySelector('.mdf-showcase__arrow--next').addEventListener('click', () => select(index + 1));
    photoButton.addEventListener('pointerdown', event => { swipeStart = { x: event.clientX, y: event.clientY }; });
    photoButton.addEventListener('pointerup', event => {
        if (!swipeStart) return;
        const dx = event.clientX - swipeStart.x;
        const dy = event.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            suppressClick = true;
            select(index + (dx < 0 ? 1 : -1));
            setTimeout(() => { suppressClick = false; }, 350);
        }
    });
    photoButton.addEventListener('pointercancel', () => { swipeStart = null; });
    photoButton.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            select(index + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });
    photoButton.addEventListener('click', () => {
        if (suppressClick) { suppressClick = false; return; }
        viewer.showModal();
        select(index);
        viewer.querySelector('[data-action="close"]').focus();
    });
    viewer.addEventListener('close', () => { pointers.clear(); photoButton.focus({ preventScroll: true }); });
    viewer.addEventListener('click', event => {
        const action = event.target.closest('[data-action]')?.dataset.action;
        if (action === 'close') viewer.close();
        if (action === 'prev') select(index - 1);
        if (action === 'next') select(index + 1);
        if (action === 'in') zoom(scale + .5);
        if (action === 'out') zoom(scale - .5);
        if (action === 'reset') { x = 0; y = 0; zoom(1); }
    });
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault(); select(index + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });
    const distance = () => {
        const points = [...pointers.values()];
        return points.length < 2 ? 0 : Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    };
    viewerStage.addEventListener('pointerdown', event => {
        viewerStage.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });
    viewerStage.addEventListener('pointermove', event => {
        const previous = pointers.get(event.pointerId);
        if (!previous) return;
        const before = distance();
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size > 1 && before) zoom(scale * distance() / before);
        else { x += event.clientX - previous.x; y += event.clientY - previous.y; paint(); }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => viewerStage.addEventListener(type, event => pointers.delete(event.pointerId)));
    viewerStage.addEventListener('wheel', event => { event.preventDefault(); zoom(scale + (event.deltaY < 0 ? .2 : -.2)); }, { passive: false });
    viewerStage.addEventListener('dblclick', () => zoom(scale > 1 ? 1 : 2));
    enlarged.addEventListener('load', paint);
    window.addEventListener('resize', () => { if (viewer.open) paint(); });
})();
