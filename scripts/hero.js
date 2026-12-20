const hero = document.getElementById("hero-wrapper");
const portrait = hero?.querySelector(".home-portrait-control");

if (portrait) {
    portrait.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse") portrait.setAttribute("data-color-preview", "");
    });
    portrait.addEventListener("pointerleave", () => portrait.removeAttribute("data-color-preview"));
    portrait.addEventListener("click", () => {
        const inColor = portrait.getAttribute("aria-pressed") === "true";
        portrait.setAttribute("aria-pressed", String(!inColor));
    });
}

async function startHomeQuotes() {
    const row = hero?.querySelector(".home-quote");
    if (!row) return;
    const readable = row.querySelector("[data-quote-text]");
    const visual = row.querySelector("[data-quote-visual]");
    const blockquote = row.querySelector("blockquote");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    let quotes;
    try {
        const response = await fetch(new URL("../data/quotes.json", import.meta.url));
        if (!response.ok) return;
        const data = await response.json();
        if (!Array.isArray(data)) return;
        quotes = [...new Set(data.filter(value => typeof value === "string").map(value => value.trim()).filter(Boolean))];
    } catch {
        return; // Keep the original HTML quote if the file cannot load.
    }
    if (!quotes.length) return;

    const [opening, ...alternates] = quotes;
    // Stack invisible copies so the quote row always fits its tallest entry.
    const measurements = quotes.map(text => {
        const measure = document.createElement("span");
        measure.className = "home-quote-measure";
        measure.setAttribute("aria-hidden", "true");
        measure.textContent = text;
        measure.hidden = true;
        return measure;
    });
    blockquote.append(...measurements);
    const segmenter = "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    let current = opening;
    let letters = [];
    let position = 0;
    let queue = [];
    let timer;
    let pointerOver = false;
    let focused = false;
    let phase = "holding";
    let visible = false;
    const hold = 5500;

    function showFull(text) {
        current = text;
        readable.textContent = text;
        visual.textContent = text;
    }

    function nextQuote() {
        if (!queue.length) {
            queue = alternates.slice();
            for (let i = queue.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [queue[i], queue[j]] = [queue[j], queue[i]];
            }
            if (queue.length > 1 && queue[0] === current) {
                queue.push(queue.shift());
            }
        }
        return queue.shift() ?? opening;
    }

    function split(text) {
        return segmenter ? Array.from(segmenter.segment(text), part => part.segment) : Array.from(text);
    }

    function queueErase() {
        if (!motion.matches && alternates.length && visible && !document.hidden && !pointerOver && !focused) {
            timer = setTimeout(startErase, hold);
        }
    }

    function type() {
        visual.textContent = letters.slice(0, ++position).join("");
        if (position < letters.length) timer = setTimeout(type, 38);
        else {
            readable.textContent = current;
            phase = "holding";
            queueErase();
        }
    }

    function erase() {
        if (pointerOver || focused) {
            phase = "holding";
            showFull(current);
            return;
        }
        visual.textContent = letters.slice(0, --position).join("");
        if (position > 0) timer = setTimeout(erase, 22);
        else {
            phase = "typing";
            current = nextQuote();
            letters = split(current);
            timer = setTimeout(type, 140);
        }
    }

    function startErase() {
        phase = "erasing";
        letters = split(current);
        position = letters.length;
        erase();
    }

    function sync() {
        clearTimeout(timer);
        const animated = !motion.matches && alternates.length > 0;
        visual.hidden = !animated;
        for (const measure of measurements) measure.hidden = !animated;
        readable.classList.toggle("is-animated", animated);
        if (animated) blockquote.tabIndex = 0;
        else blockquote.removeAttribute("tabindex");
        phase = "holding";
        showFull(current);
        queueErase();
    }

    function syncHold() {
        if (phase === "typing") return; // Let the incoming quote finish.
        clearTimeout(timer);
        if (phase === "erasing") {
            phase = "holding";
            showFull(current);
        }
        queueErase();
    }

    row.addEventListener("pointerenter", event => {
        if (event.pointerType !== "mouse") return;
        pointerOver = true;
        syncHold();
    });
    row.addEventListener("pointerleave", () => {
        pointerOver = false;
        syncHold();
    });
    row.addEventListener("focusin", () => {
        focused = true;
        syncHold();
    });
    row.addEventListener("focusout", () => {
        focused = false;
        syncHold();
    });

    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting === visible) return;
        visible = entry.isIntersecting;
        sync();
    });
    observer.observe(row);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
}

startHomeQuotes();
