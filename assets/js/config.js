/* NOVIQ settings: the only file you edit to change payment or order handling.
   Loaded first on every page. */
const SITE = {
  // Payment
  upi: "ayushrathour20@nyes",
  upiName: "NOVIQ",

  // Orders. The storefront only SELLS. Fulfilment (checking payment, sending
  // the files) happens in the separate Orders Dashboard, which holds every
  // file that is ready to buy.
  //
  // dashboardUrl: set to the dashboard's order-intake endpoint (it receives a
  //   JSON POST, see docs/ORDERS.md). Leave "" to keep email-only orders.
  dashboardUrl: "",

  // Web3Forms key: contact form, and order email (always sent as a backup).
  formKey: "acdefb25-584d-43b4-8423-de58bb8f4396",
};
