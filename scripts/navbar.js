// Live Clock Controller (Navbar)
(function initObsidianClock() {
    const clockEl = document.getElementById("nav-live-clock");
    if (!clockEl) return;

    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");
        const period = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        const formattedHours = String(hours).padStart(2, "0");
        clockEl.textContent = `${formattedHours}:${minutes}:${seconds} ${period}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
})();

// Animate a single indicator rather than separate underlines on each link.
(function initNavbarMotion() {
    const nav = document.querySelector('.obsidian-nav');
    const rail = nav?.querySelector('.nav-links');
    const indicator = rail?.querySelector('.nav-link-indicator');
    if (!nav || !rail || !indicator) return;

    const links = [...rail.querySelectorAll('a[href^="#"]')];
    const canHover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    let hovered = null;
    let current = null;
    let enteringHover = false;

    let displayed = null;
    let pendingFrame = 0;

    function paintIndicator() {
        pendingFrame = 0;
        syncCurrentLink();
        const active = document.activeElement;
        const focused = links.includes(active) && active.matches(':focus-visible') ? active : null;
        const target = focused || hovered || current;
        const placeOnEntry = enteringHover && !focused;
        enteringHover = false;
        // Read geometry once per frame. Animate a transform rather than layout width.
        const x = target?.offsetLeft;
        const scale = target ? target.offsetWidth / 100 : 0;
        if (displayed !== target || placeOnEntry) {
            rail.classList.toggle('is-sliding-indicator', Boolean(displayed && target && !placeOnEntry));
        }
        rail.classList.toggle('has-nav-indicator', Boolean(target));
        displayed = target;
        if (!target) return;
        indicator.style.setProperty('--nav-indicator-x', x + 'px');
        indicator.style.setProperty('--nav-indicator-scale', String(scale));
    }

    function queueIndicator() {
        if (!pendingFrame) pendingFrame = requestAnimationFrame(paintIndicator);
    }

    function syncCurrentLink() {
        // The underline follows what's in view. Leave the URL/history to native anchors.
        const readingLine = (nav.getBoundingClientRect().bottom + document.documentElement.clientHeight) / 2;
        const section = [...document.querySelectorAll('main > :not(#section-socials, :empty)')].find(panel => {
            const { top, bottom } = panel.getBoundingClientRect();
            return top <= readingLine && bottom > readingLine;
        });
        const next = links.find(link => link.hash === '#' + section?.id) || null;
        if (next === current) return;
        current?.removeAttribute('aria-current');
        current = next;
        current?.setAttribute('aria-current', 'location');
    }

    links.forEach(link => {
        link.addEventListener('pointerenter', event => {
            if (!canHover.matches || event.pointerType === 'touch') return;
            // On first hover, place the line under this link rather than sweeping from the current section.
            if (!hovered) enteringHover = true;
            hovered = link;
            queueIndicator();
        });
    });
    function clearHover() {
        enteringHover = false;
        hovered = null;
        queueIndicator();
    }
    rail.addEventListener('pointerleave', clearHover);
    rail.addEventListener('pointercancel', clearHover);
    canHover.addEventListener('change', clearHover);
    rail.addEventListener('focusin', queueIndicator);
    rail.addEventListener('focusout', queueIndicator);
    window.addEventListener('hashchange', queueIndicator);
    window.addEventListener('scroll', queueIndicator, { passive: true });
    window.addEventListener('resize', queueIndicator);
    document.addEventListener('portfolio:ready', queueIndicator);

    const layout = new ResizeObserver(queueIndicator);
    layout.observe(rail);
    links.forEach(link => layout.observe(link));
    queueIndicator();

    // Start the one-time entrance once the main loader has lifted.
    const loader = document.getElementById('page-loader');
    const reveal = () => nav.classList.add('navbar-ready');
    if (!loader || loader.classList.contains('hidden')) {
        reveal();
    } else {
        const observer = new MutationObserver(() => {
            if (!loader.classList.contains('hidden')) return;
            observer.disconnect();
            reveal();
        });
        observer.observe(loader, { attributes: true, attributeFilter: ['class'] });
    }
})();
