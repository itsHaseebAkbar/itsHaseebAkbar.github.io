import * as THREE from 'three';

const wrapper = document.getElementById('hero-wrapper');
const canvas = document.getElementById('hero-ambient-canvas');

if (wrapper && canvas) {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        wrapper.clientWidth / wrapper.clientHeight,
        0.1,
        100
    );
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Group positioned behind the portrait on the right
    const cosmicGroup = new THREE.Group();
    cosmicGroup.position.set(1.15, -0.1, 0);
    scene.add(cosmicGroup);

    // Subtle Tilted Orbital Ring around portrait (matches inspiration ring)
    const orbitGeo = new THREE.RingGeometry(2.35, 2.375, 128);
    const orbitMat = new THREE.MeshBasicMaterial({
        color: getComputedStyle(wrapper).getPropertyValue("--accent-frost").trim() || "#e6f1ff",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28
    });
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
    orbitRing.rotation.x = Math.PI * 0.42;
    orbitRing.rotation.y = -Math.PI * 0.14;
    cosmicGroup.add(orbitRing);

    // Subtle mouse parallax
    let targetX = 0;
    let targetY = 0;
    window.addEventListener('pointermove', (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        targetX = nx * 0.12;
        targetY = -ny * 0.12;
    });

    const resizeObserver = new ResizeObserver(() => {
        if (!wrapper.clientWidth || !wrapper.clientHeight) return;
        camera.aspect = wrapper.clientWidth / wrapper.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
    });
    resizeObserver.observe(wrapper);

    let isVisible = true;
    if (window.observeSectionVisibility) {
        window.observeSectionVisibility(wrapper, (visible) => {
            isVisible = visible;
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        if (!isVisible) return;

        orbitRing.rotation.z += 0.0018;

        cosmicGroup.rotation.y += (targetX - cosmicGroup.rotation.y) * 0.04;
        cosmicGroup.rotation.x += (targetY - cosmicGroup.rotation.x) * 0.04;

        renderer.render(scene, camera);
    }

    animate();
}
