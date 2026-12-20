// Register the three portrait strips once, when About first becomes visible.
const intro = document.querySelector("#section-about .cv-intro");
const motion = matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
if (intro && motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        if (motion.matches) intro.classList.add("cv-in-view");
        observer.disconnect();
    }, { threshold: .08 });
    observer.observe(intro);
}
