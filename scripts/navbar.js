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
