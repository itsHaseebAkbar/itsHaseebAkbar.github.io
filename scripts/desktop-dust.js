/* Sample the visible desktop itself, then hand off to the real, interactive DOM. */
const motionOff = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
const clamp = value => Math.max(0, Math.min(1, value));

function sampleSurface(nodes, bounds, scale) {
    const mask = document.createElement("canvas");
    mask.width = Math.ceil(bounds.width * scale);
    mask.height = Math.ceil(bounds.height * scale);
    const ink = mask.getContext("2d", { willReadFrequently: true });
    if (!ink) return null;
    ink.scale(scale, scale);
    const intersects = r => r.width > 0 && r.height > 0 && r.right > bounds.left &&
        r.left < bounds.right && r.bottom > bounds.top && r.top < bounds.bottom;
    const range = document.createRange();

    for (const node of nodes) {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        let glyphs = 0;
        for (let text = walker.nextNode(); text && glyphs < 5000; text = walker.nextNode()) {
            const parent = text.parentElement;
            if (!text.data.trim() || parent.closest("[hidden], script, style, .home-quote-measure")) continue;
            range.selectNodeContents(text);
            const whole = range.getBoundingClientRect();
            if (!intersects(whole) || whole.height < 3 || whole.width < 2) continue;
            const style = getComputedStyle(parent);
            if (style.visibility !== "visible" || Number(style.opacity) === 0) continue;
            ink.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
            ink.fillStyle = style.color;
            const metrics = ink.measureText("Mg");
            const size = parseFloat(style.fontSize);
            const ascent = metrics.fontBoundingBoxAscent ?? size * .8;
            const descent = metrics.fontBoundingBoxDescent ?? size * .2;
            let offset = 0;
            for (const char of text.data) {
                range.setStart(text, offset);
                range.setEnd(text, offset += char.length);
                if (!char.trim()) continue;
                const r = range.getBoundingClientRect();
                if (!intersects(r)) continue;
                const glyph = style.textTransform === "uppercase" ? char.toUpperCase() : char;
                ink.fillText(glyph, r.left - bounds.left, r.top - bounds.top + (r.height + ascent - descent) / 2);
                if (++glyphs >= 5000) break;
            }
        }

        for (const el of node.querySelectorAll("img, svg path, svg circle, svg rect, svg line, svg polyline, svg polygon, a, button, li, hr, dt, dd")) {
            if (el.closest("[hidden]")) continue;
            const r = el.getBoundingClientRect();
            if (!intersects(r) && !(el instanceof SVGGeometryElement)) continue;
            const style = getComputedStyle(el);
            if (style.visibility !== "visible" || style.display === "none") continue;
            const x = r.left - bounds.left;
            const y = r.top - bounds.top;

            if (el instanceof HTMLImageElement) {
                if (!el.complete || !el.naturalWidth || new URL(el.currentSrc, location.href).origin !== location.origin) continue;
                const contain = style.objectFit === "contain";
                const fit = (contain ? Math.min : Math.max)(r.width / el.naturalWidth, r.height / el.naturalHeight);
                const w = el.naturalWidth * fit, h = el.naturalHeight * fit;
                ink.save();
                ink.beginPath();
                ink.rect(x, y, r.width, r.height);
                ink.clip();
                ink.globalAlpha = .85;
                ink.filter = "grayscale(1)";
                ink.drawImage(el, x + (r.width - w) / 2,
                    y + (style.objectPosition.endsWith("100%") ? r.height - h : (r.height - h) / 2), w, h);
                ink.restore();
            } else if (el instanceof SVGGeometryElement) {
                const matrix = el.getScreenCTM();
                if (!matrix || !intersects(el.ownerSVGElement.getBoundingClientRect())) continue;
                const length = el.getTotalLength();
                ink.fillStyle = style.stroke !== "none" ? style.stroke : style.fill;
                for (let i = 0, steps = Math.min(140, Math.ceil(length)); i < steps; i++) {
                    const p = el.getPointAtLength(i / steps * length).matrixTransform(matrix);
                    ink.fillRect(p.x - bounds.left, p.y - bounds.top, 1.35, 1.35);
                }
            } else {
                for (const side of ["Top", "Right", "Bottom", "Left"]) {
                    const width = parseFloat(style["border" + side + "Width"]);
                    if (!width || style["border" + side + "Style"] === "none") continue;
                    ink.fillStyle = style["border" + side + "Color"];
                    ink.fillRect(x + (side === "Right" ? r.width - width : 0),
                        y + (side === "Bottom" ? r.height - width : 0),
                        ["Top", "Bottom"].includes(side) ? r.width : width,
                        ["Left", "Right"].includes(side) ? r.height : width);
                }
            }
        }
    }
    return { pixels: ink.getImageData(0, 0, mask.width, mask.height).data, width: mask.width, height: mask.height };
}

// Keyboard activation starts at the control, not the synthetic click coordinates.
export function activationPoint(event, control) {
    if (event.type === "click" && event.detail > 0) return { x: event.clientX, y: event.clientY };
    const r = control.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function playDust(scope, nodes, { duration = 760, origin } = {}) {
    if (motionOff.matches || document.hidden || !Element.prototype.animate) return null;
    const bounds = scope.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return null;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;

    const scale = Math.min(1, 1200 / bounds.width, 900 / bounds.height);
    let sample;
    try { sample = sampleSurface(nodes, bounds, scale); } catch { return null; }
    if (!sample) return null;
    const { pixels, width, height } = sample;
    const seedX = Number.isFinite(origin?.x) ? clamp((origin.x - bounds.left) / bounds.width) * bounds.width : bounds.width * .5;
    const seedY = Number.isFinite(origin?.y) ? clamp((origin.y - bounds.top) / bounds.height) * bounds.height : bounds.height * .38;
    const reachMax = Math.max(...[0, bounds.width].flatMap(x => [0, bounds.height].map(y => Math.hypot(x - seedX, y - seedY))));
    const points = [[], []];
    const stride = bounds.width < 650 ? 2 : 3;
    for (let y = 0; y < height; y += stride) {
        for (let x = 0; x < width; x += stride) {
            let best = .10, index = 0, px = x, py = y;
            for (let dy = 0; dy < stride && y + dy < height; dy++) {
                for (let dx = 0; dx < stride && x + dx < width; dx++) {
                    const i = ((y + dy) * width + x + dx) * 4;
                    const strength = pixels[i + 3] * Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) / 65025;
                    if (strength > best) { best = strength; index = i; px = x + dx; py = y + dy; }
                }
            }
            if (!index && best === .10) continue;
            const targetX = px / scale, targetY = py / scale;
            const vx = targetX - seedX, vy = targetY - seedY;
            const distance = Math.hypot(vx, vy);
            const ux = vx / (distance || 1), uy = vy / (distance || 1);
            const reach = Math.min(distance, 32 + Math.random() * Math.min(bounds.width * .12, 145));
            const accent = pixels[index + 1] > pixels[index] * 1.4 && pixels[index + 2] > pixels[index] * 1.3;
            points[Number(accent)].push({
                x: targetX, y: targetY, ux, uy,
                dx: ux * reach, dy: uy * reach, bend: (Math.random() - .5) * Math.min(reach, 62),
                phase: distance / reachMax * .46 + Math.random() * .055, strength: best,
                size: .65 + Math.random() * 1.25
            });
        }
    }
    if (!points.some(batch => batch.length)) return null;

    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(bounds.width * dpr);
    canvas.height = Math.ceil(bounds.height * dpr);
    canvas.className = "desktop-dust";
    canvas.setAttribute("aria-hidden", "true");
    ctx.scale(dpr, dpr);
    const palette = getComputedStyle(scope);
    const colors = ["--ivory", "--teal"].map(token => palette.getPropertyValue(token).trim());
    const useMask = CSS.supports("mask-image", "radial-gradient(black, transparent)");
    const fades = nodes.map(node => {
        const r = node.getBoundingClientRect();
        const local = { x: seedX + bounds.left - r.left, y: seedY + bounds.top - r.top };
        const animation = node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, fill: "both" });
        animation.pause();
        animation.currentTime = 0;
        return { animation, node, local, originalMask: node.style.maskImage };
    });
    scope.append(canvas);

    let frame, watchdog, start, pointer, done = false;
    const track = event => {
        if (event.pointerType !== "touch") pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    scope.addEventListener("pointermove", track, { passive: true });
    const signals = [
        [window, "beforeprint"], [document, "visibilitychange"],
        [motionOff, "change"], [scope, "wheel"], [scope, "pointerdown"]
    ];
    function finish() {
        if (done) return;
        done = true;
        cancelAnimationFrame(frame);
        clearTimeout(watchdog);
        scope.removeEventListener("pointermove", track);
        for (const { animation, node, originalMask } of fades) {
            animation.cancel();
            if (useMask) node.style.maskImage = originalMask;
        }
        canvas.remove();
        window.removeEventListener("resize", onResize);
        for (const [target, event] of signals) target.removeEventListener(event, finish);
        document.removeEventListener("keydown", onKey);
    }
    const onResize = () => {
        const next = scope.getBoundingClientRect();
        if (["top", "left", "width", "height"].some(key => Math.abs(next[key] - bounds[key]) > 1)) finish();
    };
    window.addEventListener("resize", onResize);
    const onKey = event => { if (event.key === "Tab" || event.key === "Escape") finish(); };
    for (const [target, event] of signals) target.addEventListener(event, finish, { passive: true });
    document.addEventListener("keydown", onKey);
    watchdog = setTimeout(finish, duration + 200);

    function paint(now) {
        start ??= now;
        const progress = (now - start) / duration;
        if (progress >= 1) return finish();
        const radius = reachMax * clamp((progress - .22) / .63);
        const fade = clamp((progress - .56) / .32);
        for (const { animation, node, local } of fades) {
            animation.currentTime = (useMask ? clamp(progress / .13) : fade) * 1000;
            if (useMask) node.style.maskImage = "radial-gradient(circle at " + local.x + "px " +
                local.y + "px, black " + Math.max(0, radius - 25) + "px, transparent " + (radius + 24) + "px)";
        }
        ctx.clearRect(0, 0, bounds.width, bounds.height);
        const spark = clamp(progress / .40);
        if (spark < 1) {
            ctx.fillStyle = colors[1];
            for (let i = 0; i < 24; i++) {
                const a = i * 2.39996;
                const r = (10 + i % 6 * 7) * spark;
                ctx.globalAlpha = (1 - spark) * (.18 + i % 4 * .12);
                ctx.fillRect(seedX + Math.cos(a) * r, seedY + Math.sin(a) * r, 1.35, 1.35);
            }
        }
        for (const [index, batch] of points.entries()) {
            ctx.fillStyle = colors[index];
            const step = Math.max(1, Math.ceil(batch.length / (index ? 2200 : 8800)));
            for (let i = 0; i < batch.length; i += step) {
                const p = batch[i];
                const age = progress - p.phase;
                if (age <= 0 || age > .59) continue;
                const t = clamp(age / .38);
                const travel = (1 - t) ** 2;
                const bend = Math.sin(Math.PI * t) * p.bend;
                let x = p.x - p.dx * travel - p.uy * bend;
                let y = p.y - p.dy * travel + p.ux * bend;
                if (pointer) {
                    const dx = x - pointer.x, dy = y - pointer.y;
                    const d = dx * dx + dy * dy;
                    if (d < 4800) {
                        const push = (1 - d / 4800) * (1 - t) * .40;
                        x += dx * push;
                        y += dy * push;
                    }
                }
                const alpha = p.strength * clamp(age / .075) * (1 - clamp((age - .34) / .25));
                if (alpha < .025) continue;
                ctx.globalAlpha = alpha;
                ctx.fillRect(x, y, p.size, p.size);
                if (i % 7 === 0 && t < .72) {
                    ctx.globalAlpha = alpha * .35;
                    ctx.fillRect(x - p.ux * (6 + 8 * travel), y - p.uy * (6 + 8 * travel), p.size, .85);
                }
            }
        }
        frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
    return finish;
}
