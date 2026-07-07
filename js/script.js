// ===== TWO A — Restaurant Website =====

// ----- Menu data -----
const MENU = {
  starters: [
    { name: "Wood-Fired Flatbread", price: "$9", desc: "Garlic confit, rosemary, sea salt, olive oil.", img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=300&q=60" },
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

// Inline SVG placeholder shown when a menu image fails to load, so a broken
// URL degrades visibly instead of leaving a broken-image icon.
const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220">' +
      '<rect width="100%" height="100%" fill="#e9e4dc"/>' +
      '<text x="50%" y="50%" fill="#8a8177" font-family="sans-serif" ' +
      'font-size="14" text-anchor="middle" dominant-baseline="middle">' +
      "Image unavailable</text></svg>"
  );

// ----- Supabase config -----
// URL and anon (publishable) key are injected via `window` in index.html.
// The anon key is designed to be exposed in client-side code; row-level
// security on the `reservations` table restricts it to inserts only.
let supabaseClient;
function getSupabaseClient() {
  if (typeof window === "undefined" || !window.supabase) return null;
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(url, key);
  }
  return supabaseClient;
}

// ----- Error-handling helpers -----

// Look up a required element, throwing a descriptive error if it is missing so
// the failure surfaces clearly instead of a generic "null" error later on.
function requireEl(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required element: #${id}`);
  return el;
}

// Run a feature's setup in isolation. If one feature fails to initialize, the
// error is reported instead of silently preventing every later feature from
// running.
function initFeature(name, setup) {
  try {
    setup();
  } catch (err) {
    console.error(`[TWO A] Failed to initialize "${name}":`, err);
  }
}

// ----- Pure helpers (unit-testable, no DOM required) -----

// Build the HTML markup for a single menu item.
function menuItemHTML(item) {
  return `
      <article class="menu-item">
        <img src="${item.img}" alt="${item.name}" loading="lazy"
             onerror="this.onerror=null;this.src='${FALLBACK_IMG}';" />
        <div>
          <div class="menu-item-head">
            <h3>${item.name}</h3>
            <span class="price">${item.price}</span>
          </div>
          <p>${item.desc}</p>
        </div>
      </article>`;
}

// Build the combined HTML for every item in a menu category.
function menuHTML(category) {
  const items = MENU[category] || [];
  return items.map(menuItemHTML).join("");
}

// Validate an email address.
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate reservation fields. Returns an error message, or "" when valid.
function validateReservation({ name, email, date, time }) {
  if (!name || !email || !date || !time) {
    return "Please fill in your name, email, date and time.";
  }
  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }
  return "";
}

// Shape a reservation form submission into the `reservations` table row.
function reservationPayload({ name, email, date, time, guests, notes }) {
  return {
    name,
    email,
    reservation_date: date,
    reservation_time: time,
    guests,
    notes: notes ? notes : null,
  };
}

// Build the confirmation message shown after a successful reservation.
function reservationConfirmation({ name, guests, date, time }) {
  return `Thank you, ${name}! Your table for ${guests} on ${date} at ${time} is requested. We'll confirm by email shortly.`;
}

// Today's date in YYYY-MM-DD form (used as the reservation date minimum).
function todayISO() {
  return new Date().toISOString().split("T")[0];
}

// ----- DOM wiring (browser only) -----
function initApp() {
  // ----- Render menu -----
  initFeature("menu", () => {
    const menuGrid = requireEl("menuGrid");
    const menuTabs = requireEl("menuTabs");

    function renderMenu(category) {
      menuGrid.innerHTML = menuHTML(category);
    }

    menuTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      try {
        renderMenu(btn.dataset.category);
      } catch (err) {
        console.error("[TWO A] Could not render menu:", err);
        menuGrid.innerHTML =
          '<p class="menu-error">Sorry, this part of the menu could not be loaded.</p>';
      }
      menuTabs.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
    });

    renderMenu("starters");
  });

  // ----- Navbar scroll state -----
  initFeature("navbar", () => {
    const navbar = requireEl("navbar");
    const backToTop = requireEl("backToTop");

    window.addEventListener("scroll", () => {
      const scrolled = window.scrollY > 60;
      navbar.classList.toggle("scrolled", scrolled);
      backToTop.classList.toggle("visible", window.scrollY > 500);
    });

    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  });

  // ----- Mobile navigation -----
  initFeature("mobile-nav", () => {
    const hamburger = requireEl("hamburger");
    const navLinks = requireEl("navLinks");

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
  });

  // ----- Active nav link highlighting & reveal on scroll -----
  initFeature("scroll-observers", () => {
    const sections = document.querySelectorAll("section[id], footer[id]");
    const linkMap = new Map(
      [...document.querySelectorAll('.nav-links a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
    );

    if (typeof IntersectionObserver !== "undefined") {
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
    }
  });

  // ----- Reservation form -----
  initFeature("reservation-form", () => {
    const form = requireEl("reservationForm");
    const formMessage = requireEl("formMessage");

    const nameInput = requireEl("name");
    const emailInput = requireEl("email");
    const dateInput = requireEl("date");
    const timeInput = requireEl("time");
    const guestsInput = requireEl("guests");
    const notesInput = document.getElementById("notes");
    const submitBtn = form.querySelector('button[type="submit"]');
    dateInput.min = todayISO();

    const showError = (msg) => {
      formMessage.classList.remove("success");
      formMessage.textContent = msg;
      formMessage.classList.add("error");
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      formMessage.classList.remove("success", "error");

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const date = dateInput.value;
      const time = timeInput.value;

      const error = validateReservation({ name, email, date, time });
      if (error) {
        showError(error);
        return;
      }

      const guests = guestsInput.value;
      const notes = notesInput ? notesInput.value.trim() : "";

      try {
        const client = getSupabaseClient();
        if (client) {
          formMessage.textContent = "Sending your reservation\u2026";
          if (submitBtn) submitBtn.disabled = true;
          const { error: dbError } = await client
            .from("reservations")
            .insert(reservationPayload({ name, email, date, time, guests, notes }));
          if (submitBtn) submitBtn.disabled = false;
          if (dbError) {
            showError("Sorry, we couldn't save your reservation. Please try again or call us.");
            return;
          }
        }
      } catch (err) {
        // A thrown/rejected insert (e.g. network failure) would otherwise be
        // an unhandled rejection, leaving the button disabled and no feedback.
        console.error("[TWO A] Reservation submission failed:", err);
        if (submitBtn) submitBtn.disabled = false;
        showError("Sorry, we couldn't save your reservation. Please try again or call us.");
        return;
      }

      formMessage.textContent = reservationConfirmation({ name, guests, date, time });
      formMessage.classList.add("success");
      form.reset();
      dateInput.min = todayISO();
    });
  });

  // ----- Footer year -----
  initFeature("footer-year", () => {
    requireEl("year").textContent = new Date().getFullYear();
  });
}

// Auto-initialize only in a browser with the expected markup present.
if (typeof document !== "undefined" && document.getElementById("menuGrid")) {
  initApp();
}

// Export pure helpers (and initApp) for unit testing under Node/CommonJS.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    MENU,
    menuItemHTML,
    menuHTML,
    isValidEmail,
    validateReservation,
    reservationPayload,
    reservationConfirmation,
    todayISO,
    initApp,
  };
}
