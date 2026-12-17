// Mobile menu
const menuBtn = document.getElementById("menu-btn");
const menu = document.getElementById("menu");
menuBtn.addEventListener("click", () => {
  menuBtn.setAttribute("aria-expanded", menu.classList.toggle("open"));
});
menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  menu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}));

// Default na daan and dark mode, with light option (pag allowed ang site)
const root = document.documentElement;
try { if (localStorage.getItem("theme") === "light") root.classList.add("light"); } catch (e) {}
document.getElementById("theme-btn").addEventListener("click", () => {
  const light = root.classList.toggle("light");
  try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
});

// Contact form: opens the visitor's email app (unfinished)
// *Updated: Gi limit nalang pa gmail. Once button is presssed, mu direct sa personal Gmail compose. (depend if logged in sa site or mu open Gmail app for mobile)
const form = document.getElementById("contact-form");
if (form) form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("name").value;
  const message = document.getElementById("message").value;
 const url = "https://mail.google.com/mail/?view=cm&fs=1&to=merniloxian@gmail.com" +
  "&su=" + encodeURIComponent("Portfolio message from " + name) +
  "&body=" + encodeURIComponent(message);
window.open(url, "_blank", "noopener");
});

// Certificate slider
const slider = document.getElementById("slider");
if (slider) {
  const track = slider.querySelector(".track");
  const total = track.children.length;
  let current = 0;
  let startX = 0;
  const show = n => {
    current = (n + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    [...track.children].forEach((slide, i) => slide.classList.toggle("active", i === current));
    slider.querySelector(".count").textContent = `${current + 1} / ${total}`;
  };
  show(0);
  slider.querySelector(".prev").addEventListener("click", () => show(current - 1));
  slider.querySelector(".next").addEventListener("click", () => show(current + 1));
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  track.addEventListener("touchstart", e => startX = e.touches[0].clientX, { passive: true });
  track.addEventListener("touchend", e => {
    const move = e.changedTouches[0].clientX - startX;
    if (Math.abs(move) > 40) show(current + (move < 0 ? 1 : -1));
  });
}

// Recipe scaler (default base recipe: 4)
const servings = document.getElementById("servings");
if (servings) {
  const items = [...document.querySelectorAll("#ingredients li")];
  const names = items.map(item => item.textContent);
  const update = () => {
    const count = Math.max(1, Number(servings.value) || 1);
    items.forEach((item, i) => {
      const amount = Math.round(item.dataset.base * count / 4 * 10) / 10;
      item.textContent = `${amount} ${item.dataset.unit} ${names[i]}`;
    });
  };
  servings.addEventListener("input", update);
  update();
}

// Sandbox minigame (lingaw2 ra tungod sa previous project)
const board = document.getElementById("board");
if (board) {
  const foods = ["🍰", "🍪", "🍩", "🧁", "🍕", "🍜"];
  const status = document.getElementById("status");
  let open = [], pairs = 0, moves = 0, round = 0;

  const flip = tile => {
    if (open.length === 2 || tile.classList.contains("open")) return;
    tile.textContent = tile.dataset.food;
    tile.classList.add("open");
    open.push(tile);
    if (open.length < 2) return;
    moves++;
    const [a, b] = open;
    if (a.dataset.food === b.dataset.food) {
      open = [];
      pairs++;
      status.textContent = pairs === 6 ? `You won in ${moves} moves!` : `Pairs found: ${pairs} of 6`;
    } else {
      const thisRound = round;
      setTimeout(() => {
        if (thisRound !== round) return;
        [a, b].forEach(t => { t.textContent = "?"; t.classList.remove("open"); });
        open = [];
      }, 800);
    }
  };

  const start = () => {
    open = []; pairs = 0; moves = 0; round++;
    status.textContent = "Find all 6 pairs.";
    board.innerHTML = "";
    const cards = [...foods, ...foods];
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    cards.forEach(food => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.textContent = "?";
      tile.dataset.food = food;
      tile.addEventListener("click", () => flip(tile));
      board.appendChild(tile);
    });
  };
  document.getElementById("restart").addEventListener("click", start);
  start();
}

// Mu fade sections in as they scroll into view
if ("IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    watcher.unobserve(entry.target);
  }), { threshold: 0.1 });
  document.querySelectorAll("#about > div, #projects h2, .card, #projects .chips, #contact > *").forEach(el => {
    el.classList.add("reveal");
    watcher.observe(el);
  });
}
