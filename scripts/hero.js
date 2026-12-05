type = "module"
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
        color: 0x8b5cf6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28
    });
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
    orbitRing.rotation.x = Math.PI * 0.42;
    orbitRing.rotation.y = -Math.PI * 0.14;
    cosmicGroup.add(orbitRing);

    // Soft Purple Cosmic Stardust Particles
    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.4) * 7.5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const dustMat = new THREE.PointsMaterial({
        color: 0xa78bfa,
        size: 0.032,
        transparent: true,
        opacity: 0.55
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    cosmicGroup.add(dustPoints);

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
        dustPoints.rotation.y += 0.0008;

        cosmicGroup.rotation.y += (targetX - cosmicGroup.rotation.y) * 0.04;
        cosmicGroup.rotation.x += (targetY - cosmicGroup.rotation.x) * 0.04;

        renderer.render(scene, camera);
    }

    animate();
}