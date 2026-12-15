const canvas = document.getElementById("grid-reveal");
const enabled = window.matchMedia(
    "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"
);
const RADIUS = 181;

if (canvas) {
    const ctx = canvas.getContext("2d");
    if (ctx) init(ctx);
}

function init(ctx) {
    let width = 0, height = 0, scale = 0, cell = 32, origin = 0;
    let pointer = null, previous = null, frame = 0;
    const theme = getComputedStyle(document.documentElement);
    const gridLine = theme.getPropertyValue("--grid-reveal-line").trim() || "rgba(245, 245, 242, 0.22)";

    function resize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        if (w === width && h === height && dpr === scale) return;
        width = w;
        height = h;
        scale = dpr;
        cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--grid-cell")) || 32;
        // Anchor the grid to the viewport so the pattern stays still as the spotlight moves.
        origin = (width - cell) / 2 + 0.5;
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        previous = null;
    }

    function paint() {
        const {x, y} = pointer;
        if (previous) ctx.clearRect(previous.x - RADIUS - 1, previous.y - RADIUS - 1, 2 * RADIUS + 2, 2 * RADIUS + 2);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
        ctx.clip();

        ctx.strokeStyle = gridLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = origin + Math.ceil((x - RADIUS - origin) / cell) * cell; gx < x + RADIUS; gx += cell) {
            ctx.moveTo(gx, y - RADIUS);
            ctx.lineTo(gx, y + RADIUS);
        }
        for (let gy = 0.5 + Math.ceil((y - RADIUS - 0.5) / cell) * cell; gy < y + RADIUS; gy += cell) {
            ctx.moveTo(x - RADIUS, gy);
            ctx.lineTo(x + RADIUS, gy);
        }
        ctx.stroke();

        ctx.globalCompositeOperation = "destination-in";
        const feather = ctx.createRadialGradient(x, y, 0, x, y, RADIUS);
        feather.addColorStop(0, "#000");
        feather.addColorStop(0.26, "#000");
        feather.addColorStop(0.62, "rgba(0,0,0,0.58)");
        feather.addColorStop(1, "transparent");
        ctx.fillStyle = feather;
        ctx.fillRect(x - RADIUS, y - RADIUS, RADIUS * 2, RADIUS * 2);
        ctx.restore();
        previous = pointer;
    }

    function draw() {
        frame = 0;
        if (!pointer || !enabled.matches) return;
        resize();
        if (!width || !height) return;
        paint();
        canvas.classList.add("is-revealed");
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function hide() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        pointer = null;
        canvas.classList.remove("is-revealed");
    }

    window.addEventListener("pointermove", event => {
        if (!enabled.matches || event.pointerType !== "mouse" || document.hidden) return;
        pointer = {x: event.clientX, y: event.clientY};
        schedule();
    }, {capture: true, passive: true});
    window.addEventListener("resize", () => { if (pointer) schedule(); }, {passive: true});
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
    enabled.addEventListener("change", hide);
}
