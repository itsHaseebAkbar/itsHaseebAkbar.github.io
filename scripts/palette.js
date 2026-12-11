(() => {
    if (window.matchMedia("(forced-colors: active)").matches) return;

    const swatches = ["#fda4c9", "#cbb5fd", "#a9bfff", "#88daff", "#83ead9",
        "#b4ee99", "#fbe08b", "#ffc093", "#f3a5ad"];
    for (let i = swatches.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [swatches[i], swatches[j]] = [swatches[j], swatches[i]];
    }

    // Each label or particle keeps its color for the duration of this page load.
    const salt = Math.floor(Math.random() * 0x100000000);
    function colorFor(key) {
        let hash = salt ^ 2166136261;
        for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
        return swatches[(hash >>> 0) % swatches.length];
    }
    window.portfolioPalette = Object.freeze({
        colorFor,
        particle: (index) => swatches[index % swatches.length]
    });

    const ignored = ".repo-cartridge, script, style, noscript, template, svg, canvas, textarea, select, option, [contenteditable]";
    const painted = new WeakSet();
    let next = 0;

    function tint(text) {
        if (!text.nodeValue?.trim()) return;
        const element = text.parentElement;
        if (!element || element === document.body || element === document.documentElement ||
            painted.has(element) || element.closest(ignored) || element.querySelector(".repo-cartridge")) return;
        const key = element.id || element.className || element.localName;
        element.style.setProperty("color", colorFor("text:" + key + ":" + next++));
        element.style.setProperty("-webkit-text-fill-color", "currentColor");
        if (element.closest(".hero-btn-purple")) {
            element.style.setProperty("text-shadow", "0 1px 2px #130921, 0 0 2px #130921");
        }
        painted.add(element);
    }

    function scan(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            tint(node);
        } else if (node.nodeType === Node.ELEMENT_NODE && !node.closest(ignored)) {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) tint(walker.currentNode);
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
