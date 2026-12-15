(() => {
    // UI colors stay fixed. Decorative particles use the shared color roles.
    const theme = getComputedStyle(document.documentElement);
    const read = name => theme.getPropertyValue(name).trim();
    const colors = [
        read("--orbit-line"), read("--orbit-line"), read("--orbit-line"),
        read("--orbit-signal"), read("--orbit-signal"),
        read("--highlight-bg"), read("--error-border")
    ].filter(Boolean);
    const offset = Math.floor(Math.random() * colors.length);
    window.portfolioPalette = Object.freeze({
        particle(index) {
            return colors[(index + offset) % colors.length] ?? "#F5F5F2";
        }
    });
})();
