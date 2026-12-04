const crypto = require("crypto");
const { ADMIN_USERNAME, ADMIN_PASSWORD, SESSION_TTL_MS } = require("./config");

const sessions = new Map(); // token -> expiry timestamp
const failures = new Map(); // ip -> { count, resetAt }
const MAX_FAILURES = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();
const matches = (input, expected) => crypto.timingSafeEqual(digest(input), digest(expected));

function checkCredentials(username, password) {
  const userOk = matches(username, ADMIN_USERNAME);
  const passOk = matches(password, ADMIN_PASSWORD);
  return userOk && passOk;
}

function createSession() {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function tokenFrom(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

function isValid(token) {
  const expires = token && sessions.get(token);
  if (!expires) return false;
  if (expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function destroySession(req) {
  const token = tokenFrom(req);
  if (token) sessions.delete(token);
}

/** Express middleware: only lets requests with a valid admin token through. */
function requireAdmin(req, res, next) {
  if (!isValid(tokenFrom(req))) return res.status(401).json({ error: "Admin login required." });
  next();
}

/** Basic brute-force protection: 5 failed logins per IP per 15 minutes. */
function isLocked(ip) {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    failures.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(ip) {
  const entry = failures.get(ip);
  if (!entry || entry.resetAt < Date.now()) {
    failures.set(ip, { count: 1, resetAt: Date.now() + LOCK_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

const clearFailures = (ip) => failures.delete(ip);

module.exports = { checkCredentials, createSession, destroySession, requireAdmin, isLocked, recordFailure, clearFailures };
