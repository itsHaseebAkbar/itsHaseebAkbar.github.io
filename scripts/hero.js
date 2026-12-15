const hero = document.getElementById('hero-wrapper');
const zone = hero?.querySelector('.hero-portrait-zone');
const portrait = zone?.querySelector('.hero-portrait-toggle');

if (portrait) {
    portrait.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') portrait.setAttribute('data-color-preview', '');
    });
    portrait.addEventListener('pointerleave', () => portrait.removeAttribute('data-color-preview'));
    portrait.addEventListener('click', () => {
        const inColor = portrait.getAttribute('aria-pressed') === 'true';
        portrait.setAttribute('aria-pressed', String(!inColor));
        // Show the new resting state immediately; preview resumes on the next hover.
        portrait.removeAttribute('data-color-preview');
    });
}

if (hero && zone && portrait) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const stacked = window.matchMedia('(width < 850px)');
    let elapsed = 0, last = 0, frame = 0;
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let visible = true;

    function updatePose(time, pointerX, pointerY) {
        const compact = stacked.matches;
        const depth = compact ? 0.6 : 1;
        const drift = Math.sin(time * Math.PI / 3.3) * 6 * depth;
        zone.style.setProperty('--hero-depth-x', (pointerX * 13 * depth).toFixed(2) + 'px');
        zone.style.setProperty('--hero-depth-y', (pointerY * 8 * depth).toFixed(2) + 'px');
        zone.style.setProperty('--hero-drift', drift.toFixed(2) + 'px');
        zone.style.setProperty('--hero-yaw', (pointerX * 4 * depth).toFixed(2) + 'deg');

    }

    function tick(now) {
        frame = 0;
        if (!visible || document.hidden || reduced.matches) return;
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;
        elapsed += dt;
        const ease = 1 - Math.exp(-7 * dt);
        x += (targetX - x) * ease;
        y += (targetY - y) * ease;
        updatePose(elapsed, x, y);
        frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        if (reduced.matches) {
            targetX = targetY = x = y = 0;
            if (visible && !document.hidden) updatePose(0, 0, 0);
        } else if (visible && !document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    }

    const clampUnit = value => Math.max(-1, Math.min(1, value));
    function resetPointer() { targetX = targetY = 0; }
    hero.addEventListener('pointermove', event => {
        if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
        const rect = hero.getBoundingClientRect();
        targetX = clampUnit((event.clientX - rect.left) / rect.width * 2 - 1);
        targetY = clampUnit((event.clientY - rect.top) / rect.height * 2 - 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', resetPointer);
    window.addEventListener('blur', resetPointer);
    finePointer.addEventListener('change', resetPointer);
    reduced.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) resetPointer();
        syncMotion();
    }).observe(zone);

    syncMotion();
}
