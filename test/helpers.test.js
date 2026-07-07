const {
  MENU,
  menuItemHTML,
  menuHTML,
  isValidEmail,
  validateReservation,
  reservationPayload,
  reservationConfirmation,
  todayISO,
} = require("../js/script.js");

describe("MENU data", () => {
  test("exposes the four expected categories", () => {
    expect(Object.keys(MENU).sort()).toEqual(["desserts", "drinks", "mains", "starters"]);
  });

  test("every item has name, price, desc and img fields", () => {
    for (const [category, items] of Object.entries(MENU)) {
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(typeof item.name).toBe("string");
        expect(item.name.length).toBeGreaterThan(0);
        expect(item.price).toMatch(/^\$\d+$/);
        expect(typeof item.desc).toBe("string");
        expect(item.desc.length).toBeGreaterThan(0);
        expect(item.img).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("menuItemHTML", () => {
  const item = {
    name: "Test Dish",
    price: "$15",
    desc: "A tasty test dish.",
    img: "https://example.com/dish.jpg",
  };

  test("includes the item name, price and description", () => {
    const html = menuItemHTML(item);
    expect(html).toContain("Test Dish");
    expect(html).toContain("$15");
    expect(html).toContain("A tasty test dish.");
  });

  test("renders the image with src and alt attributes", () => {
    const html = menuItemHTML(item);
    expect(html).toContain('src="https://example.com/dish.jpg"');
    expect(html).toContain('alt="Test Dish"');
    expect(html).toContain('loading="lazy"');
  });

  test("uses the expected menu-item markup structure", () => {
    const html = menuItemHTML(item);
    expect(html).toContain('class="menu-item"');
    expect(html).toContain('class="price"');
  });
});

describe("menuHTML", () => {
  test("renders one article per item in the category", () => {
    const html = menuHTML("starters");
    const count = (html.match(/class="menu-item"/g) || []).length;
    expect(count).toBe(MENU.starters.length);
  });

  test("includes the first starter's name", () => {
    expect(menuHTML("starters")).toContain(MENU.starters[0].name);
  });

  test("returns an empty string for an unknown category", () => {
    expect(menuHTML("nonexistent")).toBe("");
  });
});

describe("isValidEmail", () => {
  test.each([
    "user@example.com",
    "first.last@sub.domain.co",
    "a+tag@domain.io",
  ])("accepts valid email %s", (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  test.each([
    "",
    "plainaddress",
    "missing@domain",
    "@no-local.com",
    "no-at-sign.com",
    "spaces in@email.com",
    "double@@at.com",
  ])("rejects invalid email %s", (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe("validateReservation", () => {
  const valid = {
    name: "Ada",
    email: "ada@example.com",
    date: "2030-01-01",
    time: "19:00",
  };

  test("returns empty string when all fields are valid", () => {
    expect(validateReservation(valid)).toBe("");
  });

  test.each(["name", "email", "date", "time"])(
    "returns the missing-fields message when %s is blank",
    (field) => {
      const input = { ...valid, [field]: "" };
      expect(validateReservation(input)).toBe(
        "Please fill in your name, email, date and time."
      );
    }
  );

  test("returns the invalid-email message when email is malformed", () => {
    const input = { ...valid, email: "not-an-email" };
    expect(validateReservation(input)).toBe("Please enter a valid email address.");
  });
});

describe("reservationPayload", () => {
  test("maps form fields to the reservations table columns", () => {
    expect(
      reservationPayload({
        name: "Ada",
        email: "ada@example.com",
        date: "2030-01-01",
        time: "19:00",
        guests: "2 people",
        notes: "Window seat",
      })
    ).toEqual({
      name: "Ada",
      email: "ada@example.com",
      reservation_date: "2030-01-01",
      reservation_time: "19:00",
      guests: "2 people",
      notes: "Window seat",
    });
  });

  test("uses null for empty notes", () => {
    const payload = reservationPayload({
      name: "Ada",
      email: "ada@example.com",
      date: "2030-01-01",
      time: "19:00",
      guests: "2 people",
      notes: "",
    });
    expect(payload.notes).toBeNull();
  });
});

describe("reservationConfirmation", () => {
  test("builds a personalized confirmation message", () => {
    const msg = reservationConfirmation({
      name: "Ada",
      guests: "2 people",
      date: "2030-01-01",
      time: "19:00",
    });
    expect(msg).toContain("Thank you, Ada!");
    expect(msg).toContain("table for 2 people");
    expect(msg).toContain("on 2030-01-01 at 19:00");
    expect(msg).toContain("confirm by email");
  });
});

describe("todayISO", () => {
  test("returns today's date in YYYY-MM-DD format", () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayISO()).toBe(new Date().toISOString().split("T")[0]);
  });
});
