// ===== Saffron & Sage — Restaurant Website =====

// ----- Menu data -----
const MENU = {
  starters: [
    { name: "Wood-Fired Flatbread", price: "$9", desc: "Garlic confit, rosemary, sea salt, olive oil.", img: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=300&q=60" },
    { name: "Burrata & Heirloom Tomato", price: "$13", desc: "Basil oil, aged balsamic, grilled sourdough.", img: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=300&q=60" },
    { name: "Crispy Calamari", price: "$12", desc: "Lemon aioli, pickled chili, fresh herbs.", img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=300&q=60" },
    { name: "Roasted Beet Salad", price: "$11", desc: "Goat cheese, candied walnuts, citrus vinaigrette.", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=60" },
  ],
  mains: [
    { name: "Wood-Fired Lamb Shank", price: "$28", desc: "Slow-braised, saffron jus, root vegetables.", img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=60" },
    { name: "Pan-Seared Salmon", price: "$24", desc: "Lemon butter, charred asparagus, herb rice.", img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=300&q=60" },
    { name: "Truffle Mushroom Risotto", price: "$21", desc: "Wild mushrooms, parmesan, white truffle oil.", img: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=300&q=60" },
    { name: "Sage Butter Chicken", price: "$22", desc: "Free-range chicken, sage brown butter, gnocchi.", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=300&q=60" },
  ],
  desserts: [
    { name: "Dark Chocolate Fondant", price: "$10", desc: "Molten center, vanilla bean ice cream.", img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=300&q=60" },
    { name: "Honey Saffron Panna Cotta", price: "$9", desc: "Local honey, pistachio crumble, saffron threads.", img: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=300&q=60" },
    { name: "Seasonal Fruit Tart", price: "$9", desc: "Almond frangipane, crème fraîche, mint.", img: "https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?auto=format&fit=crop&w=300&q=60" },
  ],
  drinks: [
    { name: "House Red / White Wine", price: "$8", desc: "Rotating selection from local vineyards.", img: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=300&q=60" },
    { name: "Smoked Rosemary Old Fashioned", price: "$12", desc: "Bourbon, rosemary smoke, orange bitters.", img: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=300&q=60" },
    { name: "Fresh Mint Lemonade", price: "$5", desc: "Hand-pressed lemons, garden mint, sparkling water.", img: "https://images.unsplash.com/photo-1523371683702-af24f6f0b8b1?auto=format&fit=crop&w=300&q=60" },
  ],
};

// ----- Render menu -----
const menuGrid = document.getElementById("menuGrid");
const menuTabs = document.getElementById("menuTabs");

function renderMenu(category) {
  menuGrid.innerHTML = MENU[category]
    .map(
      (item) => `
      <article class="menu-item">
        <img src="${item.img}" alt="${item.name}" loading="lazy" />
        <div>
          <div class="menu-item-head">
            <h3>${item.name}</h3>
            <span class="price">${item.price}</span>
          </div>
          <p>${item.desc}</p>
        </div>
      </article>`
    )
    .join("");
}

menuTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  menuTabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  renderMenu(btn.dataset.category);
});

renderMenu("starters");

// ----- Navbar scroll state -----
const navbar = document.getElementById("navbar");
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  const scrolled = window.scrollY > 60;
  navbar.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("visible", window.scrollY > 500);
});

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ----- Mobile navigation -----
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
});

navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
  }
});

// ----- Active nav link highlighting -----
const sections = document.querySelectorAll("section[id], footer[id]");
const linkMap = new Map(
  [...document.querySelectorAll('.nav-links a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      linkMap.forEach((a) => a.classList.remove("active"));
      const link = linkMap.get(entry.target.id);
      if (link && !link.classList.contains("btn")) link.classList.add("active");
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));

// ----- Reveal on scroll -----
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ----- Reservation form -----
const form = document.getElementById("reservationForm");
const formMessage = document.getElementById("formMessage");

const dateInput = document.getElementById("date");
dateInput.min = new Date().toISOString().split("T")[0];

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formMessage.classList.remove("success", "error");

  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const date = form.date.value;
  const time = form.time.value;

  if (!name || !email || !date || !time) {
    formMessage.textContent = "Please fill in your name, email, date and time.";
    formMessage.classList.add("error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formMessage.textContent = "Please enter a valid email address.";
    formMessage.classList.add("error");
    return;
  }

  const guests = form.guests.value;
  formMessage.textContent = `Thank you, ${name}! Your table for ${guests} on ${date} at ${time} is requested. We'll confirm by email shortly.`;
  formMessage.classList.add("success");
  form.reset();
  dateInput.min = new Date().toISOString().split("T")[0];
});

// ----- Footer year -----
document.getElementById("year").textContent = new Date().getFullYear();
