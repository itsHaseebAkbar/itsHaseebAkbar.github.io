(() => {
    if (window.matchMedia("(forced-colors: active)").matches) return;

    function rgbFor(hue, saturation, lightness) {
        const amplitude = saturation * Math.min(lightness, 1 - lightness);
        return [0, 8, 4].map((channel) => {
            const k = (channel + hue / 30) % 12;
            const part = lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1));
            return Math.round(part * 255);
        });
    }

    function luminance(rgb) {
        const [r, g, b] = rgb.map((value) => {
            const v = value / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    // Pick a fresh angle and use evenly spaced hues, so one load cannot
    // accidentally come out all one color. Lift shades that are too dark.
    const count = 36;
    const firstHue = Math.random() * 360;
    const paletteLightness = 0.63 + Math.random() * 0.10;
    const minimumLuminance = 7 * (luminance([24, 20, 31]) + 0.05) - 0.05;
    const swatches = Array.from({ length: count }, (_, i) => {
        const hue = (firstHue + 360 * i / count + (Math.random() - 0.5) * 4 + 360) % 360;
        const saturation = 0.52 + Math.random() * 0.38;
        let lightness = paletteLightness + Math.random() * 0.12;
        let rgb = rgbFor(hue, saturation, lightness);
        while (luminance(rgb) < minimumLuminance) {
            lightness += 0.0125;
            rgb = rgbFor(hue, saturation, lightness);
        }
        return "#" + rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("");
    });
    for (let i = swatches.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [swatches[i], swatches[j]] = [swatches[j], swatches[i]];
    }

    // Each word and particle keeps its color for the duration of this page load.
    const salt = Math.floor(Math.random() * 0x100000000);
    function wordColor(key, index) {
        let hash = salt ^ 2166136261;
        for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
        return swatches[((hash >>> 0) + index) % swatches.length];
    }
    window.portfolioPalette = Object.freeze({
        wordColor,
        particle: (index) => swatches[index % swatches.length]
    });

    const ignored = ".repo-cartridge, [data-palette-run], script, style, noscript, template, svg, canvas, textarea, select, option, [contenteditable]";
    const owners = new WeakMap();
    let next = 0;

    function tint(text) {
        const value = text.nodeValue;
        const element = text.parentElement;
        if (!value?.trim() || !element || !element.isConnected ||
            element === document.body || element === document.documentElement || element.closest(ignored)) return;

        if (!owners.has(element)) owners.set(element, next++);
        let runIndex = 0;
        for (let sibling = text.previousSibling; sibling; sibling = sibling.previousSibling) {
            if (sibling.nodeType === Node.TEXT_NODE ? sibling.nodeValue.trim() : sibling.hasAttribute?.("data-palette-run")) runIndex++;
        }
        const run = document.createElement("span");
        run.dataset.paletteRun = "";
        run.style.all = "unset";

        const primaryButton = element.closest(".hero-btn-purple");
        const key = "text:" + owners.get(element) + ":" + runIndex;
        let wordIndex = 0;
        for (const token of value.match(/\s+|\S+/gu) ?? []) {
            // Keep whitespace and standalone punctuation as original text.
            if (!/[\p{L}\p{N}]/u.test(token)) {
                run.append(document.createTextNode(token));
                continue;
            }
            const word = document.createElement("span");
            word.dataset.paletteWord = "";
            word.textContent = token;
            word.style.all = "unset";
            word.style.color = wordColor(key, wordIndex++);
            word.style.setProperty("-webkit-text-fill-color", "currentColor");
            if (primaryButton) word.style.textShadow = "0 1px 2px #130921, 0 0 2px #130921";
            run.append(word);
        }
        if (wordIndex) text.replaceWith(run);
    }

    function scan(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            tint(node);
        } else if (node.nodeType === Node.ELEMENT_NODE && !node.closest(ignored)) {
            const texts = [];
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) texts.push(walker.currentNode);
            for (const text of texts) tint(text);
        }
    }

    const observer = new MutationObserver((changes) => {
        for (const change of changes) {
            if (change.type === "characterData") tint(change.target);
            else for (const node of change.addedNodes) scan(node);
        }
    });
    scan(document.body);
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
})();
