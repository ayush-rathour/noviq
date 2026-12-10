// The cart is stored locally in the visitor's browser.
const Cart = {
  key: "noviq_cart_v2",

  get() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) || "[]");
      return Array.isArray(saved)
        ? [...new Set(saved.filter((id) => typeof id === "string"))]
        : [];
    } catch {
      return [];
    }
  },

  set(ids) {
    try {
      localStorage.setItem(this.key, JSON.stringify(ids));
    } catch (error) {
      console.warn("NOVIQ couldn't save the cart:", error);
    }
    this.paint();
  },

  add(id) {
    if (!id) return;
    const ids = this.get();
    if (!ids.includes(id)) this.set([...ids, id]);
    else this.paint();
  },

  remove(id) {
    this.set(this.get().filter((item) => item !== id));
  },

  clear() {
    this.set([]);
  },

  async paint() {
    const ids = this.get();
    const count = $("#cc");
    const itemsRoot = $("#ci");
    const summaryRoot = $("#cs");
    if (!count || !itemsRoot || !summaryRoot) return;

    count.textContent = ids.length;
    count.classList.toggle("z", ids.length === 0);

    try {
      const products = await load;
      const selected = ids
        .map((id) => products.find((product) => product.id === id))
        .filter((product) => product && canBuy(product))
        .filter(Boolean);
      const total = selected.reduce(
        (sum, product) => sum + (Number(product.price_inr) || 0),
        0,
      );

      if (!selected.length) {
        itemsRoot.innerHTML = `
          <div class="ce">
            <p class="empty-title">Your cart is empty</p>
            <p>Find a resource you like and add it here. Check out once for everything.</p>
            <a href="explore.html">Explore resources →</a>
          </div>`;
        summaryRoot.innerHTML = "";
        return;
      }

      itemsRoot.innerHTML = selected
        .map(
          (product) => `
        <div class="ci">
          <div class="ci-info">
            <b>${escapeHTML(product.title)}</b>
            <small>${product.price_inr ? `₹${Number(product.price_inr).toLocaleString("en-IN")}` : "Free"}</small>
          </div>
          <button type="button" data-rm="${escapeHTML(product.id)}" aria-label="Remove ${escapeHTML(product.title)} from cart">×</button>
        </div>`,
        )
        .join("");

      summaryRoot.innerHTML = `
        <div class="tot">
          <span>Total</span>
          <b>₹${total.toLocaleString("en-IN")}</b>
        </div>
        <button class="btn" type="button" data-checkout>Checkout · ₹${total.toLocaleString("en-IN")} <span>→</span></button>
        <button class="btn o" type="button" id="cl">Clear cart</button>
        <p class="cart-note">Pay by UPI · Files sent to your email · 7-day refund</p>`;
    } catch (error) {
      console.error("NOVIQ cart error:", error);
      itemsRoot.innerHTML =
        '<p class="ce">Your list could not be loaded. Please refresh the page.</p>';
      summaryRoot.innerHTML = "";
    }
  },
};

document.body.insertAdjacentHTML(
  "beforeend",
  '<aside id="ct" aria-label="Cart" aria-live="polite"><div class="dh"><h3>Your cart</h3><button class="ib cx" type="button" aria-label="Close cart">×</button></div><div id="ci"></div><div id="cs"></div></aside>',
);

// Small confirmation toast: shows what changed without opening the drawer.
let toastTimer;
const hideToast = () => {
  clearTimeout(toastTimer);
  $("#toast")?.classList.remove("show");
};
const showToast = (message) => {
  let el = $("#toast");
  if (!el) {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="toast" role="status" aria-live="polite"></div>',
    );
    el = $("#toast");
    el.addEventListener("mouseenter", () => clearTimeout(toastTimer));
    el.addEventListener(
      "mouseleave",
      () => (toastTimer = setTimeout(hideToast, 2200)),
    );
  }
  el.innerHTML = `<span class="t-ico">${icon("check", 16)}</span><span class="t-msg"></span><button type="button" data-open-list>View list</button>`;
  el.querySelector(".t-msg").textContent = message;
  // restart the entrance so repeated adds feel acknowledged
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  const badge = $("#cb");
  badge?.classList.remove("bump");
  void badge?.offsetWidth;
  badge?.classList.add("bump");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 4200);
};

const toggleCart = (open) => document.body.classList.toggle("ct", open);

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const removeButton = event.target.closest("[data-rm]");

  if (addButton) {
    const id = addButton.dataset.add;
    const already = Cart.get().includes(id);
    Cart.add(id);
    addButton.innerHTML = "✓ In your cart";
    addButton.classList.add("added");
    load
      .then((list) => list.find((item) => item.id === id))
      .then((item) =>
        showToast(
          already
            ? `${item ? item.title : "This resource"} is already in your list`
            : `${item ? item.title : "Resource"} added to your cart`,
        ),
      )
      .catch(() => showToast("Added to your cart"));
  }
  if (event.target.closest("[data-open-list]")) {
    hideToast();
    toggleCart(true);
  }
  if (removeButton) Cart.remove(removeButton.dataset.rm);
  if (event.target.closest("#cb")) toggleCart(true);
  if (event.target.closest(".cx")) toggleCart(false);
  if (event.target.closest("#cl")) Cart.clear();
});

$("#ov")?.addEventListener("click", () => toggleCart(false));
addEventListener("keydown", (event) => {
  if (event.key === "Escape") toggleCart(false);
});

Cart.paint();

