/**
 * @jest-environment jsdom
 */
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const bodyMarkup = html
  .replace(/<!DOCTYPE[^>]*>/i, "")
  .replace(/<html[^>]*>/i, "")
  .replace(/<\/html>/i, "");

function loadApp() {
  document.documentElement.innerHTML = bodyMarkup;
  window.scrollTo = jest.fn();
  let mod;
  jest.isolateModules(() => {
    mod = require("../js/script.js");
  });
  return mod;
}

function setScrollY(value) {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true });
}

describe("initApp DOM wiring", () => {
  beforeEach(() => {
    jest.resetModules();
    loadApp();
  });

  test("renders the starters menu on load", () => {
    const grid = document.getElementById("menuGrid");
    const items = grid.querySelectorAll(".menu-item");
    expect(items.length).toBe(4);
    expect(grid.innerHTML).toContain("Wood-Fired Flatbread");
  });

  test("clicking a menu tab renders that category and marks it active", () => {
    const mainsTab = document.querySelector('.tab[data-category="mains"]');
    mainsTab.click();

    expect(mainsTab.classList.contains("active")).toBe(true);
    expect(document.querySelector('.tab[data-category="starters"]').classList.contains("active")).toBe(false);
    expect(document.getElementById("menuGrid").innerHTML).toContain("Pan-Seared Salmon");
  });

  test("hamburger toggles the mobile nav open/closed", () => {
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");

    hamburger.click();
    expect(hamburger.classList.contains("open")).toBe(true);
    expect(navLinks.classList.contains("open")).toBe(true);

    hamburger.click();
    expect(hamburger.classList.contains("open")).toBe(false);
    expect(navLinks.classList.contains("open")).toBe(false);
  });

  test("clicking a nav link closes the mobile nav", () => {
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");
    hamburger.click();

    navLinks.querySelector("a").click();
    expect(hamburger.classList.contains("open")).toBe(false);
    expect(navLinks.classList.contains("open")).toBe(false);
  });

  test("scroll toggles navbar and back-to-top state", () => {
    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");

    setScrollY(700);
    window.dispatchEvent(new Event("scroll"));
    expect(navbar.classList.contains("scrolled")).toBe(true);
    expect(backToTop.classList.contains("visible")).toBe(true);

    setScrollY(0);
    window.dispatchEvent(new Event("scroll"));
    expect(navbar.classList.contains("scrolled")).toBe(false);
    expect(backToTop.classList.contains("visible")).toBe(false);
  });

  test("back-to-top button scrolls to the top", () => {
    document.getElementById("backToTop").click();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  test("sets the footer year to the current year", () => {
    expect(document.getElementById("year").textContent).toBe(String(new Date().getFullYear()));
  });

  test("sets the reservation date input minimum to today", () => {
    const expected = new Date().toISOString().split("T")[0];
    expect(document.getElementById("date").min).toBe(expected);
  });
});

describe("IntersectionObserver-driven behavior", () => {
  let observers;

  beforeEach(() => {
    jest.resetModules();
    observers = [];
    global.IntersectionObserver = class {
      constructor(callback, options) {
        this.callback = callback;
        this.options = options;
        this.observed = [];
        observers.push(this);
      }
      observe(el) {
        this.observed.push(el);
      }
      unobserve(el) {
        this.observed = this.observed.filter((e) => e !== el);
      }
      disconnect() {
        this.observed = [];
      }
      // Test helper: fire the callback for a set of entries.
      trigger(entries) {
        this.callback(entries, this);
      }
    };
    loadApp();
  });

  afterEach(() => {
    delete global.IntersectionObserver;
  });

  test("registers a section observer and a reveal observer", () => {
    expect(observers.length).toBe(2);
    const [sectionObserver, revealObserver] = observers;
    expect(sectionObserver.observed.length).toBeGreaterThan(0);
    expect(revealObserver.observed.length).toBe(document.querySelectorAll(".reveal").length);
  });

  test("highlights the nav link for the intersecting section", () => {
    const [sectionObserver] = observers;
    const menuSection = document.getElementById("menu");
    const menuLink = document.querySelector('.nav-links a[href="#menu"]');

    sectionObserver.trigger([{ isIntersecting: true, target: menuSection }]);
    expect(menuLink.classList.contains("active")).toBe(true);

    const aboutSection = document.getElementById("about");
    const aboutLink = document.querySelector('.nav-links a[href="#about"]');
    sectionObserver.trigger([{ isIntersecting: true, target: aboutSection }]);
    expect(aboutLink.classList.contains("active")).toBe(true);
    expect(menuLink.classList.contains("active")).toBe(false);
  });

  test("ignores sections that are not intersecting", () => {
    const [sectionObserver] = observers;
    const menuSection = document.getElementById("menu");
    const menuLink = document.querySelector('.nav-links a[href="#menu"]');
    sectionObserver.trigger([{ isIntersecting: false, target: menuSection }]);
    expect(menuLink.classList.contains("active")).toBe(false);
  });

  test("does not highlight button-style links", () => {
    const [sectionObserver] = observers;
    const reservation = document.getElementById("reservation");
    const bookLink = document.querySelector('.nav-links a[href="#reservation"]');
    expect(bookLink.classList.contains("btn")).toBe(true);
    sectionObserver.trigger([{ isIntersecting: true, target: reservation }]);
    expect(bookLink.classList.contains("active")).toBe(false);
  });

  test("reveal observer adds the visible class and unobserves the element", () => {
    const [, revealObserver] = observers;
    const el = document.querySelector(".reveal");
    const before = revealObserver.observed.length;
    revealObserver.trigger([{ isIntersecting: true, target: el }]);
    expect(el.classList.contains("visible")).toBe(true);
    expect(revealObserver.observed.length).toBe(before - 1);
  });

  test("reveal observer ignores non-intersecting elements", () => {
    const [, revealObserver] = observers;
    const el = document.querySelectorAll(".reveal")[1];
    revealObserver.trigger([{ isIntersecting: false, target: el }]);
    expect(el.classList.contains("visible")).toBe(false);
  });
});

describe("reservation form submission", () => {
  beforeEach(() => {
    jest.resetModules();
    loadApp();
  });

  function fillForm({ name, email, date, time }) {
    document.getElementById("name").value = name;
    document.getElementById("email").value = email;
    document.getElementById("date").value = date;
    document.getElementById("time").value = time;
    return document.getElementById("reservationForm");
  }

  test("shows an error when required fields are missing", () => {
    const form = fillForm({ name: "", email: "", date: "", time: "" });
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const msg = document.getElementById("formMessage");
    expect(msg.classList.contains("error")).toBe(true);
    expect(msg.textContent).toBe("Please fill in your name, email, date and time.");
  });

  test("shows an error for an invalid email", () => {
    const form = fillForm({
      name: "Ada",
      email: "not-an-email",
      date: "2030-01-01",
      time: "19:00",
    });
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const msg = document.getElementById("formMessage");
    expect(msg.classList.contains("error")).toBe(true);
    expect(msg.textContent).toBe("Please enter a valid email address.");
  });

  test("shows a success confirmation and resets the form when valid", () => {
    const form = fillForm({
      name: "Ada",
      email: "ada@example.com",
      date: "2030-01-01",
      time: "19:00",
    });
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const msg = document.getElementById("formMessage");
    expect(msg.classList.contains("success")).toBe(true);
    expect(msg.textContent).toContain("Thank you, Ada!");
    expect(document.getElementById("name").value).toBe("");
  });
});

describe("reservation form Supabase integration", () => {
  let insertMock;
  let fromMock;

  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  function configureSupabase(insertResult) {
    insertMock = jest.fn(() => Promise.resolve(insertResult));
    fromMock = jest.fn(() => ({ insert: insertMock }));
    window.SUPABASE_URL = "https://demo.supabase.co";
    window.SUPABASE_ANON_KEY = "anon-key";
    window.supabase = { createClient: jest.fn(() => ({ from: fromMock })) };
  }

  afterEach(() => {
    delete window.supabase;
    delete window.SUPABASE_URL;
    delete window.SUPABASE_ANON_KEY;
  });

  function fillForm({ name, email, date, time }) {
    document.getElementById("name").value = name;
    document.getElementById("email").value = email;
    document.getElementById("date").value = date;
    document.getElementById("time").value = time;
    return document.getElementById("reservationForm");
  }

  test("inserts the reservation and confirms on success", async () => {
    configureSupabase({ error: null });
    jest.resetModules();
    loadApp();

    document.getElementById("guests").value = "2 people";
    document.getElementById("notes").value = "Window seat";
    const form = fillForm({
      name: "Ada",
      email: "ada@example.com",
      date: "2030-01-01",
      time: "19:00",
    });
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await flush();

    expect(fromMock).toHaveBeenCalledWith("reservations");
    expect(insertMock).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@example.com",
      reservation_date: "2030-01-01",
      reservation_time: "19:00",
      guests: "2 people",
      notes: "Window seat",
    });

    const msg = document.getElementById("formMessage");
    expect(msg.classList.contains("success")).toBe(true);
    expect(msg.textContent).toContain("Thank you, Ada!");
    expect(document.getElementById("name").value).toBe("");
  });

  test("shows an error and keeps the form when the insert fails", async () => {
    configureSupabase({ error: { message: "insert failed" } });
    jest.resetModules();
    loadApp();

    const form = fillForm({
      name: "Ada",
      email: "ada@example.com",
      date: "2030-01-01",
      time: "19:00",
    });
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await flush();

    const msg = document.getElementById("formMessage");
    expect(msg.classList.contains("error")).toBe(true);
    expect(msg.classList.contains("success")).toBe(false);
    expect(msg.textContent).toContain("couldn't save your reservation");
    expect(document.getElementById("name").value).toBe("Ada");
  });
});
