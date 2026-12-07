const slides = Array.from(document.querySelectorAll(".slide"));
const contents = document.querySelector("#contents");
const controls = document.querySelector("#controls");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
let active = 0;
function show() {
  const match = /^#slide-([1-8])$/.exec(location.hash);
  active = match ? Number(match[1]) - 1 : 0;
  slides.forEach((slide, i) => { slide.hidden = i !== active; });
  controls.hidden = false;
  prev.disabled = active === 0;
  next.disabled = active === slides.length - 1;
  document.querySelector("#counter").textContent = (active + 1) + " / " + slides.length;
  document.querySelector("#bar").style.width = (100 * (active + 1) / slides.length) + "%";
  contents.open = false;
  window.scrollTo(0, 0);
}
function go(i) {
  if (i >= 0 && i < slides.length) location.hash = slides[i].id;
}
prev.addEventListener("click", () => go(active - 1));
next.addEventListener("click", () => go(active + 1));
contents.addEventListener("click", e => { if (e.target.closest("a")) contents.open = false; });
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key === "Escape") { contents.open = false; return; }
  if (contents.open) return;
  const targets = {ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1};
  if (Object.hasOwn(targets, e.key)) { e.preventDefault(); go(targets[e.key]); }
});
window.addEventListener("hashchange", show);
show();
