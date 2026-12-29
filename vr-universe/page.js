// Store links: see STORE_LINKS at the top of index.html.
document.querySelectorAll(".store").forEach(function (mark) {
  const url = (window.STORE_LINKS || {})[mark.dataset.store];
  if (!url) return;
  mark.href = url;
  mark.querySelector("small").textContent = "Available on";
});

// Header: turns black after scrolling, like the home page. The menu button is for phones.
const bar = document.getElementById("bar");
const menu = document.getElementById("menu");
const menuButton = document.getElementById("menu-button");
function shade() { bar.classList.toggle("scrolled", scrollY > 300); }
addEventListener("scroll", shade, { passive: true });
shade();
menuButton.addEventListener("click", function () {
  menuButton.setAttribute("aria-expanded", String(menu.classList.toggle("open")));
});

// Video: plays by itself, unless the visitor's device asks for less motion.
const film = document.getElementById("film");
const play = document.getElementById("play");
const sound = document.getElementById("sound");
play.hidden = false;
const label = function () { play.textContent = film.paused ? "Play" : "Pause"; };
film.addEventListener("play", label);
film.addEventListener("pause", label);
label();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) film.play().catch(label);
play.addEventListener("click", function () { film.paused ? film.play() : film.pause(); });
if (film.hasAttribute("data-sound")) {
  sound.hidden = false;
  sound.addEventListener("click", function () {
    film.muted = !film.muted;
    sound.textContent = film.muted ? "Sound on" : "Sound off";
  });
}

// Distance counter: moves between the distances in data-km as you scroll past each picture.
const LIGHT_YEAR = 9.4607e12;
const counter = document.getElementById("counter");
const distance = document.getElementById("distance");
const stops = Array.from(document.querySelectorAll(".stop"));

function twoFigures(n) {
  if (n < 10) return (Math.round(n * 10) / 10).toLocaleString("en-GB");
  const step = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return (Math.round(n / step) * step).toLocaleString("en-GB", { maximumFractionDigits: 0 });
}
function words(n, unit) {
  if (n >= 1e9) return twoFigures(n / 1e9) + " billion " + unit;
  if (n >= 1e6) return twoFigures(n / 1e6) + " million " + unit;
  return twoFigures(n) + " " + unit;
}
function format(km) {
  if (km < 1) return "0 km";
  return km < LIGHT_YEAR / 10 ? words(km, "km") : words(km / LIGHT_YEAR, "light-years");
}
function update() {
  const middle = innerHeight / 2;
  const points = stops.map(function (stop) {
    const box = stop.querySelector("img").getBoundingClientRect();
    return { y: box.top + box.height / 2 - middle, hold: box.height * 0.3, km: Number(stop.dataset.km) };
  });
  const first = points[0], last = points[points.length - 1];
  counter.classList.toggle("on", first.y < innerHeight * 0.6 && last.y > -innerHeight * 0.75);
  let km = first.km;
  points.forEach(function (point, i) {
    if (point.y - point.hold <= 0) km = point.km;
    const next = points[i + 1];
    if (!next) return;
    const from = point.y + point.hold, to = next.y - next.hold;
    if (from < 0 && to > 0) {
      const t = from / (from - to);
      km = Math.pow(10, (1 - t) * Math.log10(point.km + 1) + t * Math.log10(next.km + 1)) - 1;
    }
  });
  distance.textContent = format(km);
}
let waiting = false;
function queue() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(function () { waiting = false; update(); });
}
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
addEventListener("load", update);
update();
