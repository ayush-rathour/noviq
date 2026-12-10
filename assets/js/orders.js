/* Sends a finished checkout to the Orders Dashboard (if configured) and to
   email via Web3Forms. Email is the backup, so no order is lost if the
   dashboard is down. The order is accepted if either one succeeds. */
const Orders = {
  // order: { ref, email, utr, total, items: [{id, title, price_inr}], list, spam }
  async submit(order) {
    const jobs = [this.toEmail(order)];
    if (SITE.dashboardUrl) jobs.push(this.toDashboard(order));
    const results = await Promise.allSettled(jobs);
    if (!results.some((r) => r.status === "fulfilled"))
      throw new Error("order send failed");
  },

  async toDashboard(o) {
    const res = await fetch(SITE.dashboardUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ref: o.ref,
        email: o.email,
        upi_txn_id: o.utr,
        amount_inr: o.total,
        currency: "INR",
        items: o.items.map((p) => ({ id: p.id, title: p.title, price_inr: p.price_inr })),
        created_at: new Date().toISOString(),
        source: "noviq-storefront",
      }),
    });
    if (!res.ok) throw new Error("dashboard " + res.status);
  },

  async toEmail(o) {
    const body = new FormData();
    body.append("access_key", SITE.formKey);
    body.append("subject", `NOVIQ order ${o.ref} · ${inr(o.total)}`);
    body.append("from_name", "NOVIQ Store");
    body.append("email", o.email);
    body.append(
      "message",
      `Order ${o.ref}\nAmount: ${inr(o.total)} (UPI)\nUPI transaction ID: ${o.utr}\nCustomer email: ${o.email}\n\nItems:\n${o.list}`,
    );
    if (o.spam) body.append("botcheck", "true");
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error("email send failed");
  },
};
