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

// Keep the matching navigation link marked when jumping by hash.
(() => {
  const links = document.querySelectorAll(".nav-links a[href^='#']");
  function syncCurrentLink() {
    links.forEach(link => {
      if (location.hash && link.getAttribute("href") === location.hash) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }
  syncCurrentLink();
  window.addEventListener("hashchange", syncCurrentLink);
})();
