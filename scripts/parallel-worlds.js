import { scenes, sceneSize, paintScene } from "./world-scenes.js";

const sky = document.getElementById("parallel-sky");
const windowLayer = document.getElementById("parallel-scenes");
const enabled = window.matchMedia(
    "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"
);

const slots = [
    [0.50, 0.84], [0.14, 0.39], [0.87, 0.40], [0.63, 0.20],
    [0.44, 0.52], [0.16, 0.76], [0.85, 0.77], [0.27, 0.20]
];

function chapter(section, label, ids) {
    return {
        section: document.getElementById(section),
        label,
        points: ids.map((id, index) => ({scene: scenes.get(id), slot: slots[index]}))
    };
}
const chapters = [
    chapter("section-hero", "HERO", [5, 1, 2, 3, 4, 19, 20, 21]),
    chapter("section-github", "VAULT", [6, 7, 8, 9, 10, 11, 12, 22]),
    chapter("section-skills", "SKILLS", [13, 14, 15, 16, 17, 18, 23, 24])
];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const TAU = Math.PI * 2;

if (sky && windowLayer) {
    const ctx = sky.getContext("2d");
    const overlay = windowLayer.getContext("2d");
    if (ctx && overlay) init(ctx, overlay);
}

function init(ctx, overlay) {
    let w = 0;
    let h = 0;
    let dpr = 0;
    let navbar = 68;
    let pointer = null;
    let picked = null;
    let entered = 0;
    let opened = 0;
    let frame = 0;
    let stars = [];

    function rand(index, salt) {
        let hash = Math.imul(index + 633, 1597334677) ^ Math.imul(salt, 3812015801);
        hash = Math.imul(hash ^ (hash >>> 16), 2246822519);
        return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
    }

    function resize() {
        const width = sky.clientWidth;
        const height = sky.clientHeight;
        const scale = Math.min(window.devicePixelRatio || 1, 1.5);
        if (width === w && height === h && scale === dpr) return;
        w = width;
        h = height;
        dpr = scale;
        navbar = document.querySelector(".obsidian-nav")?.offsetHeight || 68;
        for (const [canvas, context] of [[sky, ctx], [windowLayer, overlay]]) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.lineCap = "round";
            context.lineJoin = "round";
        }
        stars = Array.from({length: Math.round(w * h / 2900)}, (_, i) => ({
            x: rand(i, 7) * w, y: rand(i, 19) * h, size: 0.5 + rand(i, 29) * 1.7, tint: rand(i, 31)
        }));
    }

    function point(context, x, y, radius, style) {
        context.beginPath();
        context.arc(x, y, radius, 0, TAU);
        context.fillStyle = style;
        context.fill();
    }

    function activeChapter() {
        const probe = navbar + (h - navbar) * 0.4;
        let active = chapters[0];
        for (const item of chapters) {
            if (item.section?.firstElementChild && item.section.getBoundingClientRect().top <= probe) active = item;
        }
        return active;
    }

    function coordinates(item) {
        return item.points.map(({scene, slot: [xp, yp]}) => {
            const x = clamp(w * xp, 30, w - 30);
            const y = clamp(h * yp, navbar + 35, h - 32);
            return { scene, x, y, distance: Math.hypot(x - pointer.x, y - pointer.y) };
        });
    }

    function drawSpotlight(now, positions) {
        const { x, y } = pointer;
        const age = clamp((now - opened) / 190, 0, 1);
        const radius = 150 + 35 * Math.sin(age * Math.PI * 0.5);
        const left = x - radius;
        const top = y - radius;
        const diameter = radius * 2;

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.clip();
        ctx.fillStyle = "rgba(48, 76, 139, 0.58)";
        ctx.fillRect(left, top, diameter, diameter);

        // The alternate sky is fixed; only the patch revealed by the mouse moves.
        ctx.strokeStyle = "rgba(154, 191, 255, 0.27)";
        ctx.lineWidth = 0.75;
        for (let band = -1; band < Math.ceil(h / 100); band++) {
            const base = band * 100 + 26;
            if (Math.abs(base - y) > radius + 100) continue;
            ctx.beginPath();
            ctx.moveTo(0, base + 48);
            ctx.bezierCurveTo(w * 0.29, base - 102, w * 0.7, base + 58, w, base - 54);
            ctx.stroke();
        }
        for (const star of stars) {
            if (Math.abs(star.x - x) > radius || Math.abs(star.y - y) > radius) continue;
            const color = star.tint < 0.18 ? "rgba(255, 221, 160, 0.86)" : "rgba(198, 227, 255, 0.8)";
            point(ctx, star.x, star.y, star.size, color);
            if (star.size > 1.9) {
                ctx.strokeStyle = "rgba(190, 222, 255, 0.55)";
                ctx.beginPath();
                ctx.moveTo(star.x - 3, star.y); ctx.lineTo(star.x + 3, star.y);
                ctx.moveTo(star.x, star.y - 3); ctx.lineTo(star.x, star.y + 3);
                ctx.stroke();
            }
        }
        for (const item of positions) {
            if (item.distance > 115) continue;
            ctx.globalAlpha = 1 - item.distance / 115;
            ctx.strokeStyle = item.scene.color;
            ctx.lineWidth = 0.8;
            ctx.strokeRect(item.x - 3, item.y - 3, 6, 6);
            ctx.fillStyle = item.scene.color;
            ctx.font = "9px 'JetBrains Mono', monospace";
            ctx.fillText(String(item.scene.id).padStart(2, "0"), item.x + 8, item.y + 3);
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-in";
        const feather = ctx.createRadialGradient(x, y, 0, x, y, radius);
        feather.addColorStop(0, "#000");
        feather.addColorStop(0.26, "#000");
        feather.addColorStop(0.58, "rgba(0, 0, 0, 0.55)");
        feather.addColorStop(1, "transparent");
        ctx.fillStyle = feather;
        ctx.fillRect(left, top, diameter, diameter);
        ctx.restore();
    }

    function drawWindow(item, chapterLabel, elapsed, progress) {
        const scale = clamp(w / 1050, 0.71, 1.18);
        const sw = sceneSize.width * scale;
        const sh = sceneSize.height * scale;
        const left = clamp(item.x < w * 0.57 ? item.x + 27 : item.x - sw - 27, 10, w - sw - 10);
        const top = clamp(item.y - sh * 0.55, navbar + 9, h - sh - 11);
        overlay.save();
        overlay.globalAlpha = clamp(elapsed / 130, 0, 1);
        overlay.strokeStyle = item.scene.color;
        overlay.lineWidth = 1;
        overlay.beginPath();
        overlay.moveTo(item.x, item.y);
        overlay.lineTo(item.x < left ? left : left + sw, clamp(item.y, top + 12, top + sh - 12));
        overlay.stroke();
        point(overlay, item.x, item.y, 2.8, item.scene.color);
        overlay.translate(left, top);
        overlay.scale(scale, scale);
        paintScene(overlay, item.scene, progress, chapterLabel);
        overlay.restore();
    }

    function draw(now) {
        frame = 0;
        if (!pointer || !enabled.matches) return;
        resize();
        if (!w || !h || pointer.y <= navbar) {
            hide();
            return;
        }
        const chapter = activeChapter();
        const positions = coordinates(chapter);
        const closest = positions.reduce((a, b) => a.distance < b.distance ? a : b);
        const radius = clamp(w * 0.053, 43, 82);
        const focus = closest.distance < radius ? closest : null;
        const id = focus?.scene.id ?? null;
        if (id !== picked) {
            picked = id;
            entered = now;
        }
        ctx.clearRect(0, 0, w, h);
        overlay.clearRect(0, 0, w, h);
        drawSpotlight(now, positions);
        const elapsed = now - entered - 95;
        if (focus && elapsed >= 0) {
            drawWindow(focus, chapter.label, elapsed, clamp((elapsed - 65) / focus.scene.duration, 0, 1));
        }
        sky.classList.add("is-revealed");
        windowLayer.classList.toggle("is-revealed", Boolean(focus && elapsed >= 0));
        if (now - opened < 190 || (focus && elapsed < focus.scene.duration + 65)) schedule();
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function hide() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        pointer = null;
        picked = null;
        sky.classList.remove("is-revealed");
        windowLayer.classList.remove("is-revealed");
    }

    window.addEventListener("pointermove", event => {
        if (!enabled.matches || event.pointerType !== "mouse" || document.hidden) return;
        if (!pointer) opened = performance.now();
        pointer = {x: event.clientX, y: event.clientY};
        schedule();
    }, {capture: true, passive: true});
    window.addEventListener("scroll", () => { if (pointer) schedule(); }, {passive: true});
    window.addEventListener("resize", () => { if (pointer) schedule(); }, {passive: true});
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
    enabled.addEventListener("change", hide);
}
