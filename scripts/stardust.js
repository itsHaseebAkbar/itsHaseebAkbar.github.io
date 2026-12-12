(() => {
    const canvas = document.getElementById("page-stardust");
    const ctx = canvas && canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const field = Array.from({ length: 260 }, () => ({
        x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random() * Math.PI * 2
    }));
    const colors = field.map((_, i) => window.portfolioPalette?.particle(i) ?? "#e6f1ff");
    let width = 0, height = 0, count = 0, frame = 0, last = 0, time = 0;
    let offsetX = 0, offsetY = 0, targetX = 0, targetY = 0;

    function paint() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < count; i++) {
            const p = field[i];
            const depth = 0.3 + p.depth * 0.7;
            const x = p.x * width + offsetX * depth + Math.cos(time * 0.46 + p.phase) * 14 * depth;
            const y = p.y * height + offsetY * depth + Math.sin(time * 0.36 + p.phase) * 18 * depth;
            const radius = 0.55 + depth * 0.8;
            ctx.globalAlpha = (0.13 + depth * 0.39) * (0.87 + Math.sin(time * 0.75 + p.phase) * 0.13);
            ctx.fillStyle = colors[i];
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function resize() {
        const bounds = canvas.getBoundingClientRect();
        width = bounds.width;
        height = bounds.height;
        count = Math.min(field.length, Math.max(42, Math.round(width * height / 6400)));
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        paint();
    }

    function animate(now) {
        frame = 0;
        if (document.hidden || reduced.matches) return;
        if (!last || now - last >= 29) {
            const dt = last ? Math.min((now - last) / 1000, 0.07) : 0;
            last = now;
            time += dt;
            const smoothing = 1 - Math.exp(-dt * 9);
            offsetX += (targetX - offsetX) * smoothing;
            offsetY += (targetY - offsetY) * smoothing;
            paint();
        }
        frame = requestAnimationFrame(animate);
    }

    function syncMotion() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        if (document.hidden) return;
        if (reduced.matches) {
            offsetX = offsetY = targetX = targetY = 0;
            paint();
        } else {
            frame = requestAnimationFrame(animate);
        }
    }

    window.addEventListener("pointermove", (event) => {
        if (reduced.matches || event.pointerType !== "mouse" || !width || !height) return;
        targetX = (event.clientX / width - 0.5) * 36;
        targetY = (event.clientY / height - 0.5) * 36;
    }, { passive: true });
    function resetPointer() { targetX = targetY = 0; }
    document.documentElement.addEventListener("pointerleave", resetPointer);
    window.addEventListener("blur", resetPointer);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", syncMotion);
    reduced.addEventListener("change", syncMotion);
    resize();
    syncMotion();
})();
