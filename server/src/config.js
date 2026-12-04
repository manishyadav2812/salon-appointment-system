const path = require("path");

module.exports = {
  PORT: process.env.PORT || 5000,
  DB_PATH: process.env.DB_PATH || path.join(__dirname, "..", "data", "salon.sqlite"),
  STATUSES: ["Booked", "Confirmed", "Completed", "Cancelled"],
  // Business hours in minutes from midnight (9:00 AM - 7:00 PM)
  OPENING_MINUTE: 9 * 60,
  CLOSING_MINUTE: 19 * 60,

  // Admin login. Hardcoded for now: override with env vars and change before going online.
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "manish",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "manish123",
  SESSION_TTL_MS: 8 * 60 * 60 * 1000
};
