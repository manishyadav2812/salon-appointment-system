const express = require("express");
const auth = require("../auth");

const router = express.Router();

router.post("/login", (req, res) => {
  if (auth.isLocked(req.ip)) {
    return res.status(429).json({ error: "Too many failed attempts. Try again in a few minutes." });
  }
  const { username, password } = req.body || {};
  if (!auth.checkCredentials(username ?? "", password ?? "")) {
    auth.recordFailure(req.ip);
    return res.status(401).json({ error: "Incorrect username or password." });
  }
  auth.clearFailures(req.ip);
  res.json({ token: auth.createSession() });
});

router.post("/logout", (req, res) => {
  auth.destroySession(req);
  res.json({ message: "Signed out." });
});

router.get("/me", auth.requireAdmin, (_req, res) => res.json({ ok: true }));

module.exports = router;
