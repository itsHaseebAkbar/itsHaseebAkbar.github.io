const hero = document.getElementById('hero-wrapper');
const canvas = document.getElementById('hero-ambient-canvas');
const zone = hero?.querySelector('.hero-portrait-zone');
const portrait = zone?.querySelector('.hero-portrait-toggle');
const photo = portrait?.querySelector('.hero-portrait-img');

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

if (hero && canvas && zone && portrait && photo) {
    // The portrait switch works even if the optional Three.js import is unavailable.
    import('three').then(initHeroScene).catch(error => {
        console.warn('Hero orbit unavailable:', error.message);
        canvas.hidden = true;
    });
}

function initHeroScene(THREE) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const stacked = window.matchMedia('(width < 850px)');
    const theme = getComputedStyle(hero);
    const ink = (role, fallback) => theme.getPropertyValue(role).trim() || fallback;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 6;

    let renderer = null;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        // Keep the portrait, cards and lightweight DOM parallax usable without WebGL.
        canvas.hidden = true;
    }

    const rig = new THREE.Group();
    scene.add(rig);

    function makeOrbit({ radius, rx, ry, accent, phase, speed, trackAlpha, arcAlpha, dotSize }) {
        const plane = new THREE.Group();
        plane.rotation.set(rx, ry, 0);
        rig.add(plane);
        const track = new THREE.Mesh(
            new THREE.RingGeometry(radius - 0.007, radius + 0.007, 112),
            new THREE.MeshBasicMaterial({
                color: ink('--orbit-line', '#F5F5F2'), side: THREE.DoubleSide,
                transparent: true, opacity: trackAlpha, depthWrite: false
            })
        );
        plane.add(track);

        const sweep = new THREE.Group();
        plane.add(sweep);
        // Five adjacent steps fade into the rail, so the moving point has a short tail.
        const span = Math.PI * 0.38;
        const direction = Math.sign(speed);
        for (let i = 0; i < 5; i++) {
            const start = direction > 0 ? -span + i * span / 5 : (4 - i) * span / 5;
            const halfWidth = 0.007 + i * 0.003;
            const arc = new THREE.Mesh(
                new THREE.RingGeometry(radius - halfWidth, radius + halfWidth, 12, 1, start, span / 5),
                new THREE.MeshBasicMaterial({
                    color: accent, side: THREE.DoubleSide, transparent: true,
                    opacity: arcAlpha * (0.22 + i * 0.19), depthWrite: false
                })
            );
            arc.position.z = 0.006;
            sweep.add(arc);
        }
        const point = new THREE.Mesh(
            new THREE.SphereGeometry(dotSize, 12, 8),
            new THREE.MeshBasicMaterial({ color: accent })
        );
        point.position.x = radius;
        sweep.add(point);
        return { plane, sweep, rx, ry, phase, speed };
    }

    const orbits = [
        makeOrbit({
            radius: 2.34, rx: 1.27, ry: -0.33,
            accent: ink('--orbit-signal', '#55DF8B'), phase: -0.38, speed: 0.65,
            trackAlpha: 0.30, arcAlpha: 0.94, dotSize: 0.048
        }),
        makeOrbit({
            radius: 1.91, rx: -1.23, ry: 0.30,
            accent: ink('--highlight-bg', '#FFD447'), phase: 2.8, speed: -0.43,
            trackAlpha: 0.19, arcAlpha: 0.57, dotSize: 0.031
        })
    ];

    let elapsed = 0, last = 0, frame = 0, width = 0, height = 0;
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

        rig.rotation.set(-pointerY * 0.21, pointerX * 0.25, Math.sin(time * 0.32) * 0.07);
        for (const [i, orbit] of orbits.entries()) {
            orbit.plane.rotation.x = orbit.rx + Math.sin(time * 0.44 + i * 1.7) * 0.12;
            orbit.plane.rotation.y = orbit.ry + Math.sin(time * 0.37 + i) * 0.11;
            orbit.sweep.rotation.z = orbit.phase + time * orbit.speed;
        }
        if (renderer && width && height) renderer.render(scene, camera);
    }

    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (width && height && renderer) {
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.setSize(width, height, false);
            const stage = zone.getBoundingClientRect();
            const view = canvas.getBoundingClientRect();
            const worldH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            const anchorX = stage.left + stage.width / 2;
            // Anchor to the visible artwork, not the taller object-fit box.
            const fittedHeight = photo.naturalWidth
                ? Math.min(portrait.offsetHeight, portrait.offsetWidth * photo.naturalHeight / photo.naturalWidth)
                : portrait.offsetHeight;
            const restingTransform = getComputedStyle(portrait).transform;
            const restingOffset = restingTransform === 'none' ? 0 : new DOMMatrixReadOnly(restingTransform).m42;
            const anchorY = stage.top + portrait.offsetTop + portrait.offsetHeight - fittedHeight
                + fittedHeight * (stacked.matches ? 0.64 : 0.62) + restingOffset;
            rig.position.set((anchorX - view.left - width / 2) * worldH / height,
                (height / 2 - anchorY + view.top) * worldH / height, 0);
            const diameter = Math.min(stage.width * (stacked.matches ? 0.96 : 1.14), stage.height * 1.15);
            rig.scale.setScalar(Math.min(1.16, diameter * worldH / height / 4.7));
        }
        if (visible && !document.hidden) updatePose(reduced.matches ? 0 : elapsed, x, y);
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

    function resetPointer() { targetX = targetY = 0; }
    hero.addEventListener('pointermove', event => {
        if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
        const rect = hero.getBoundingClientRect();
        targetX = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
        targetY = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', resetPointer);
    window.addEventListener('blur', resetPointer);
    finePointer.addEventListener('change', resetPointer);
    reduced.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);

    const size = new ResizeObserver(resize);
    size.observe(hero);
    size.observe(zone);
    size.observe(portrait);
    photo.addEventListener('load', resize);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) resetPointer();
        syncMotion();
    }).observe(zone);

    resize();
    syncMotion();
}
