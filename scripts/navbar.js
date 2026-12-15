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

    function moveIndicator() {
        const focused = links.includes(document.activeElement) && document.activeElement.matches(':focus-visible')
            ? document.activeElement : null;
        const target = focused || hovered || current;
        if (!target) {
            rail.classList.remove('has-nav-indicator');
            return;
        }
        // offset metrics stay stable during the entrance and during viewport resizing.
        indicator.style.setProperty('--nav-indicator-x', target.offsetLeft + 'px');
        indicator.style.setProperty('--nav-indicator-width', target.offsetWidth + 'px');
        rail.classList.add('has-nav-indicator');
    }

    function syncCurrentLink() {
        current = links.find(link => link.getAttribute('href') === location.hash) || null;
        links.forEach(link => {
            if (link === current) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        moveIndicator();
    }

    links.forEach(link => {
        link.addEventListener('pointerenter', event => {
            if (!canHover.matches || event.pointerType === 'touch') return;
            hovered = link;
            moveIndicator();
        });
    });
    function clearHover() {
        hovered = null;
        moveIndicator();
    }
    rail.addEventListener('pointerleave', clearHover);
    rail.addEventListener('pointercancel', clearHover);
    canHover.addEventListener('change', clearHover);
    rail.addEventListener('focusin', moveIndicator);
    rail.addEventListener('focusout', () => requestAnimationFrame(moveIndicator));
    window.addEventListener('hashchange', syncCurrentLink);

    const layout = new ResizeObserver(moveIndicator);
    layout.observe(rail);
    links.forEach(link => layout.observe(link));
    syncCurrentLink();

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
