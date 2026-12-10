const $ = (id) => document.getElementById(id);

// Intro loader
window.addEventListener("load", () => setTimeout(() => $("loader").classList.add("done"), 650));

// Mobile navigation
$("menuToggle").addEventListener("click", () => $("nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => $("nav").classList.remove("open")));

// Light / dark mode switch (remembers the visitor's choice)
const themeButton = $("themeToggle");
function applyTheme(theme) {
  const isLight = theme === "light";
  document.body.classList.toggle("light", isLight);
  themeButton.textContent = isLight ? "☾" : "☼";
  themeButton.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  themeButton.title = isLight ? "Switch to dark mode" : "Switch to light mode";
  try { localStorage.setItem("rodnyx-theme", theme); } catch (e) {}
}
let savedTheme = "dark";
try { savedTheme = localStorage.getItem("rodnyx-theme") || "dark"; } catch (e) {}
applyTheme(savedTheme === "light" ? "light" : "dark");
themeButton.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});

// Philippine local clock
function updateClock() {
  $("philTime").textContent = "PH TIME " + new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: true
  }).format(new Date());
}
updateClock();
setInterval(updateClock, 30000);

// Reveal animation
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".hero-content,.hero-visual").forEach(el => {
  el.classList.add("reveal");
  revealObserver.observe(el);
});

// Contact form: opens the visitor's app; user presses Send there.
const OWNER_WHATSAPP = "639121429813";
const OWNER_EMAIL = "rodneyando122055@gmail.com";
function buildMessage() {
  const name = $("senderName").value.trim();
  const email = $("senderEmail").value.trim();
  const message = $("senderMessage").value.trim();
  if (!name || !message) {
    $("formNote").textContent = "Please enter your name and message first.";
    return null;
  }
  return `Hello Rodney!\\nName: ${name}\\nEmail: ${email || "Not provided"}\\nMessage: ${message}`;
}
$("sendWhatsApp").addEventListener("click", () => {
  const msg = buildMessage();
  if (msg) window.open(`https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});
$("sendEmail").addEventListener("click", () => {
  const msg = buildMessage();
  if (msg) window.location.href = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent("Message from RODNYX website")}&body=${encodeURIComponent(msg)}`;
});

// Gallery lightbox
document.querySelectorAll(".gallery-item").forEach(item => {
  item.addEventListener("click", () => {
    const img = item.querySelector("img");
    if (!img.getAttribute("src") || !img.complete || img.naturalWidth === 0) {
      alert("Add your photo to the images folder first.");
      return;
    }
    $("lightboxImage").src = item.dataset.full;
    $("lightbox").classList.add("open");
  });
});
function closeLightbox() { $("lightbox").classList.remove("open"); }
$("closeLightbox").addEventListener("click", closeLightbox);
$("lightbox").addEventListener("click", e => { if (e.target === $("lightbox")) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

// Background soundtrack (starts only after the visitor taps PLAY)
const player = $("musicPlayer");
const musicButton = $("musicToggle");
const musicStatus = $("musicStatus");
function setMusicState(playing, message) {
  musicButton.textContent = playing ? "Ⅱ PAUSE" : "▶ PLAY";
  musicButton.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
  musicStatus.textContent = message;
}
musicButton.addEventListener("click", async () => {
  if (!player.paused) {
    player.pause();
    setMusicState(false, "Music paused");
    return;
  }
  musicStatus.textContent = "Loading BAGYO…";
  try {
    // Start playback directly from the visitor's tap for mobile browser permission.
    player.load();
    await player.play();
    setMusicState(true, "BAGYO is playing");
  } catch (error) {
    const code = player.error?.code;
    const message = code === 4
      ? "MP3 format or file path not supported. Check /audio/track.mp3."
      : code === 2
        ? "Network error while loading the song. Refresh and try again."
        : "Playback was blocked. Tap PLAY again or open the site in Chrome.";
    setMusicState(false, message);
    console.error("RODNYX audio playback failed:", { error, mediaError: player.error, source: player.currentSrc });
  }
});
player.addEventListener("play", () => setMusicState(true, "BAGYO is playing"));
player.addEventListener("pause", () => {
  if (!player.ended) setMusicState(false, "Music paused");
});
player.addEventListener("ended", () => setMusicState(false, "Track finished — tap PLAY to listen again"));
player.addEventListener("error", () => {
  const code = player.error?.code;
  const message = code === 4
    ? "This audio format or file path is not supported. Check /audio/track.mp3."
    : code === 2
      ? "Network error loading BAGYO. Check your connection and refresh."
      : "Audio could not load. Refresh the page and try again.";
  setMusicState(false, message);
});

// Minimal desktop cursor accent
if (window.matchMedia("(hover:hover)").matches) {
  document.addEventListener("mousemove", e => {
    $("cursorDot").style.left = e.clientX + "px";
    $("cursorDot").style.top = e.clientY + "px";
  });
}
