import * as THREE from 'three';

const wrapper = document.getElementById('hero-wrapper');
const canvas = document.getElementById('hero-ambient-canvas');

if (wrapper && canvas) {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        100
    );
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Group positioned behind the portrait on the right
    const cosmicGroup = new THREE.Group();
    cosmicGroup.position.set(1.15, -0.1, 0);
    scene.add(cosmicGroup);

    // Subtle Tilted Orbital Ring around portrait (matches inspiration ring)
    const orbitGeo = new THREE.RingGeometry(2.35, 2.375, 128);
    const theme = getComputedStyle(wrapper);
    const orbitMat = new THREE.MeshBasicMaterial({
        color: theme.getPropertyValue("--orbit-line").trim() || "#F5F5F2",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28
    });
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
    orbitRing.rotation.x = Math.PI * 0.42;
    orbitRing.rotation.y = -Math.PI * 0.14;
    const signalArc = new THREE.Mesh(
        new THREE.RingGeometry(2.35, 2.375, 36, 1, Math.PI * 0.96, Math.PI * 0.36),
        new THREE.MeshBasicMaterial({
            color: theme.getPropertyValue("--orbit-signal").trim() || "#55DF8B",
            side: THREE.DoubleSide, transparent: true, opacity: 0.62
        })
    );
    orbitRing.add(signalArc);
    cosmicGroup.add(orbitRing);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Subtle mouse parallax
    let targetX = 0;
    let targetY = 0;
    window.addEventListener('pointermove', (e) => {
        if (reducedMotion.matches) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        targetX = nx * 0.12;
        targetY = -ny * 0.12;
    });

    const portraitZone = wrapper.querySelector('.hero-portrait-zone');
    const portrait = wrapper.querySelector('.hero-portrait-img');
    const stackedLayout = window.matchMedia('(width < 850px)');
    const resizeObserver = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);

        if (stackedLayout.matches && portrait) {
            const canvasRect = canvas.getBoundingClientRect();
            const portraitRect = portrait.getBoundingClientRect();
            const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            const centerY = portraitRect.top + portraitRect.height * 0.54 - canvasRect.top;
            cosmicGroup.position.set(0, (0.5 - centerY / height) * worldHeight, 0);
            cosmicGroup.scale.setScalar(Math.min(1, width * 0.88 / height * worldHeight / 4.75));
        } else {
            cosmicGroup.position.set(1.15, -0.1, 0);
            cosmicGroup.scale.setScalar(1);
        }
    });
    resizeObserver.observe(wrapper);
    if (portraitZone) resizeObserver.observe(portraitZone);

    let isVisible = true;
    if (window.observeSectionVisibility) {
        window.observeSectionVisibility(wrapper, (visible) => {
            isVisible = visible;
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        if (!isVisible) return;

        if (!reducedMotion.matches) orbitRing.rotation.z += 0.0018;

        cosmicGroup.rotation.y += (targetX - cosmicGroup.rotation.y) * 0.04;
        cosmicGroup.rotation.x += (targetY - cosmicGroup.rotation.x) * 0.04;

        renderer.render(scene, camera);
    }

    animate();
}
