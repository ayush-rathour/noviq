/* ---------- Checkout: pay by UPI, confirm, get files by email ---------- */
const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newRef = () =>
  "NVQ-" +
  Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (b) => REF_CHARS[b % 32],
  ).join("");
const upiLink = (amount, ref) =>
  `upi://pay?pa=${encodeURIComponent(SITE.upi)}&pn=${encodeURIComponent(SITE.upiName)}&am=${amount}.00&cu=INR&tn=${encodeURIComponent("NOVIQ " + ref)}`;

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return ok;
    } catch {
      return false;
    }
  }
};

const Checkout = {
  el: null,
  close() {
    document.body.classList.remove("co-open");
  },
  pane(name) {
    this.el
      .querySelectorAll("[data-pane]")
      .forEach((p) => (p.hidden = p.dataset.pane !== name));
    this.el
      .querySelectorAll(".co-steps li")
      .forEach((li) =>
        li.classList.toggle(
          "on",
          li.dataset.step === name ||
            (name === "done" && li.dataset.step === "confirm"),
        ),
      );
    this.el.querySelector(".co-card").scrollTop = 0;
  },
  async open(ids) {
    const products = await load;
    const items = ids
      .map((id) => products.find((p) => p.id === id && canBuy(p)))
      .filter(Boolean);
    if (!items.length) return;
    const total = items.reduce((s, p) => s + p.price_inr, 0),
      worth = items.reduce(
        (s, p) =>
          s +
          (p.category === "bundle"
            ? bundleWorth(p) || p.price_inr
            : p.price_inr),
        0,
      ),
      ref = newRef(),
      list = items
        .map((p) => `- ${p.title} (${inr(p.price_inr)}) [${p.id}]`)
        .join("\n"),
      ready = !!SITE.upi;
    document.body.classList.remove("ct");
    this.el?.remove();
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div id="co" role="dialog" aria-modal="true" aria-labelledby="co-t">
        <div class="co-bg" data-co-close></div>
        <div class="co-card">
          <button type="button" class="co-x" data-co-close aria-label="Close checkout">×</button>
          <h2 id="co-t">Checkout</h2>
          <ol class="co-steps"><li class="on" data-step="pay"><b>1</b>Pay</li><li data-step="confirm"><b>2</b>Confirm</li><li data-step="files"><b>3</b>Get files</li></ol>

          <div data-pane="pay">
            <ul class="co-items">${items.map((p) => `<li><span>${escapeHTML(p.title)}</span><b>${inr(p.price_inr)}</b></li>`).join("")}</ul>
            <div class="co-tot"><span>Total</span><span>${worth > total ? `<s class="was">${inr(worth)}</s>` : ""}<b>${inr(total)}</b></span></div>
            ${
              ready
                ? `
            <div class="co-upi">
              <div class="co-qr">${qrSVG(upiLink(total, ref))}</div>
              <div class="co-how">
                <b>Scan with any UPI app</b>
                <small>GPay, PhonePe, Paytm, BHIM. The amount is filled in for you.</small>
                <a class="btn co-app" href="${escapeHTML(upiLink(total, ref))}">Open UPI app <span>→</span></a>
                <div class="co-upiid"><div><small>UPI ID</small><code>${escapeHTML(SITE.upi)}</code></div><button type="button" class="co-ci" data-copy="${escapeHTML(SITE.upi)}" aria-label="Copy UPI ID" title="Copy UPI ID">${icon("copy", 17)}</button></div>
                <span class="co-sr" role="status" aria-live="polite" data-copy-status></span>
              </div>
            </div>
            <button type="button" class="btn co-go" data-co-next>I've paid ${inr(total)} <span>→</span></button>`
                : `
            <p class="co-msg">Online payment is being set up. Send us your order by email and we'll share payment details.</p>
            <a class="btn co-go" href="${enquiry("Order enquiry", `I'd like to order:\n${list}\nTotal: ${inr(total)}`)}">Order by email <span>→</span></a>`
            }
          </div>

          <form data-pane="confirm" hidden novalidate>
            <p class="co-lead">Almost done. Tell us where to send your files and which payment to match.</p>
            <div class="co-field"><label for="co-e">Your email <small>(files are sent here)</small></label><input id="co-e" name="email" type="email" autocomplete="email" inputmode="email" required></div>
            <div class="co-field"><label for="co-u">UPI transaction ID <small>(12 digits, shown in your UPI app)</small></label><input id="co-u" name="utr" inputmode="numeric" maxlength="12" pattern="[0-9]{12}" placeholder="e.g. 412345678901" required></div>
            <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn co-go" type="submit">Confirm order <span>→</span></button>
            <button type="button" class="co-back" data-co-back>← Back to payment</button>
            <p class="co-msg" role="alert" hidden></p>
          </form>

          <div data-pane="done" class="co-done" hidden></div>
          <p class="co-trust">${icon("lock", 14)} Order ${ref} · 7-day refund promise</p>
        </div>
      </div>`,
    );
    const el = (this.el = document.getElementById("co"));
    document.body.classList.add("co-open");
    el.querySelector("[data-co-next],.co-go")?.focus({ preventScroll: true });

    const form = el.querySelector("form"),
      msg = form.querySelector(".co-msg");
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-co-next]")) {
        this.pane("confirm");
        form.email.focus();
      }
      if (e.target.closest("[data-co-back]")) this.pane("pay");
      const c = e.target.closest("[data-copy]");
      if (c)
        copyText(c.dataset.copy).then((done) => {
          const status = el.querySelector("[data-copy-status]");
          c.classList.toggle("ok", done);
          c.innerHTML = icon(done ? "check" : "copy", 17);
          c.setAttribute("aria-label", done ? "UPI ID copied" : "Copy UPI ID");
          if (status)
            status.textContent = done
              ? "UPI ID copied"
              : "Couldn't copy. Select the UPI ID and copy it manually.";
          clearTimeout(c._t);
          c._t = setTimeout(() => {
            c.classList.remove("ok");
            c.innerHTML = icon("copy", 17);
            c.setAttribute("aria-label", "Copy UPI ID");
            if (status) status.textContent = "";
          }, 1800);
        });
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.email.value.trim(),
        utr = form.utr.value.trim();
      msg.hidden = false;
      msg.classList.remove("ok");
      if (!/^\S+@\S+\.\S+$/.test(email))
        return (msg.textContent = "Please enter a valid email address.");
      if (!/^\d{12}$/.test(utr))
        return (msg.textContent =
          "The UPI transaction ID is 12 digits. Find it in your payment details.");
      const btn = form.querySelector(".co-go"),
        label = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = "Sending…";
      msg.hidden = true;
      try {
        await Orders.submit({
          ref,
          email,
          utr,
          total,
          items,
          list,
          spam: form.botcheck.checked,
        });
        Cart.clear();
        el.querySelector(".co-done").innerHTML =
          `<span class="co-check">${icon("check", 30)}</span><h2>Order received</h2><p>We're matching your payment now. Your files will be emailed to <b>${escapeHTML(email)}</b> as soon as it's confirmed.</p><div class="co-ref"><small>Order reference</small><b>${ref}</b></div><button class="btn" type="button" data-co-close>Keep browsing</button>`;
        this.pane("done");
      } catch (err) {
        console.error("NOVIQ order error:", err);
        btn.disabled = false;
        btn.innerHTML = label;
        msg.hidden = false;
        msg.innerHTML = `We couldn't send your order. Check your connection and try again, or <a href="${enquiry("Order " + ref, `Order ${ref}\nUPI transaction ID: ${utr}\nEmail: ${email}\n${list}`)}">send it by email</a>.`;
      }
    });
  },
};

document.addEventListener("click", (e) => {
  const buy = e.target.closest("[data-buy]");
  if (buy) return Checkout.open([buy.dataset.buy]);
  if (e.target.closest("[data-checkout]")) return Checkout.open(Cart.get());
  if (e.target.closest("[data-co-close]")) Checkout.close();
});
document.addEventListener(
  "keydown",
  (e) => e.key === "Escape" && Checkout.close(),
);
