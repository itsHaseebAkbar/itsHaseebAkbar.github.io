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
        portrait.removeAttribute("data-color-preview");
    });
}

if (hero) {
    const buttons = [...hero.querySelectorAll("[data-home-lens]")];
    const readings = [...hero.querySelectorAll("[data-home-reading]")];
    for (const button of buttons) {
        button.addEventListener("click", () => {
            const lens = button.dataset.homeLens;
            for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
            for (const reading of readings) reading.hidden = reading.dataset.homeReading !== lens;
        });
    }
}
