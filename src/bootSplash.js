// Fades out the boot splash from index.html once React has painted.
// Kept on screen for a short minimum so a fast load doesn't just flash it.
const MIN_VISIBLE_MS = 2500;

export function hideBootSplash() {
  const el = document.getElementById("boot-splash");
  if (!el || el.dataset.hiding) return;
  el.dataset.hiding = "1";
  const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
  setTimeout(() => {
    el.classList.add("hide");
    el.addEventListener("transitionend", () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 1000); // in case transitionend never fires
  }, wait);
}
