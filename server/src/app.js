const express = require("express");
const cors = require("cors");

const servicesRouter = require("./routes/services");
const appointmentsRouter = require("./routes/appointments");
const authRouter = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/services", servicesRouter);
app.use("/api/auth", authRouter);
app.use("/api/appointments", appointmentsRouter);

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Unexpected server error." });
});

module.exports = app;
