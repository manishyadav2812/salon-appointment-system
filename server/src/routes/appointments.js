const express = require("express");
const { rows, one, run, save } = require("../db");
const { STATUSES, OPENING_MINUTE, CLOSING_MINUTE } = require("../config");
const { requireAdmin } = require("../auth");

const router = express.Router();

const APPOINTMENT_QUERY = `
  SELECT a.id, a.customer_name, a.phone, a.service_id, a.appointment_date,
         a.appointment_time, a.notes, a.status, a.created_at,
         s.name AS service_name, s.duration_minutes, s.price
  FROM appointments a
  JOIN services s ON s.id = a.service_id
`;

const toMinutes = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

// Public: only date, time and duration of active bookings, so the form can grey out taken slots.
router.get("/busy", (_req, res) => {
  res.json(rows(
    `SELECT a.appointment_date, a.appointment_time, s.duration_minutes
     FROM appointments a JOIN services s ON s.id = a.service_id
     WHERE a.status != 'Cancelled' AND a.appointment_date >= date('now', '-1 day')`
  ));
});

// Admin only: full appointment list with customer details.
router.get("/", requireAdmin, (req, res) => {
  const { date, status } = req.query;
  const conditions = [];
  const params = [];
  if (date) { conditions.push("a.appointment_date = ?"); params.push(date); }
  if (status && status !== "All") { conditions.push("a.status = ?"); params.push(status); }

  let sql = APPOINTMENT_QUERY;
  if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
  sql += " ORDER BY a.appointment_date DESC, a.appointment_time DESC, a.id DESC";
  res.json(rows(sql, params));
});

router.post("/", (req, res) => {
  const { customer_name, phone, service_id, appointment_date, appointment_time, notes = "" } = req.body || {};

  if (!customer_name?.trim() || !phone?.trim() || !service_id || !appointment_date || !appointment_time) {
    return res.status(400).json({ error: "Please complete all required fields." });
  }
  if (customer_name.trim().length > 80 || phone.trim().length > 25) {
    return res.status(400).json({ error: "Name or phone number is too long." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date) || !/^\d{2}:\d{2}$/.test(appointment_time)) {
    return res.status(400).json({ error: "Please choose a valid date and time." });
  }
  const chosen = new Date(`${appointment_date}T${appointment_time}:00`);
  if (Number.isNaN(chosen.getTime()) || chosen <= new Date()) {
    return res.status(400).json({ error: "Please choose a future date and time." });
  }

  const service = one("SELECT * FROM services WHERE id = ?", [Number(service_id)]);
  if (!service) return res.status(400).json({ error: "Please select a valid service." });

  const start = toMinutes(appointment_time);
  const end = start + Number(service.duration_minutes);
  if (start < OPENING_MINUTE || start >= CLOSING_MINUTE || end > CLOSING_MINUTE) {
    return res.status(400).json({ error: "Choose a start time between 9:00 AM and 7:00 PM, allowing time for the service before closing." });
  }

  const sameDay = rows(
    `SELECT a.appointment_time, s.duration_minutes
     FROM appointments a JOIN services s ON s.id = a.service_id
     WHERE a.appointment_date = ? AND a.status != 'Cancelled'`,
    [appointment_date]
  );
  const overlaps = sameDay.some((item) => {
    const existingStart = toMinutes(item.appointment_time);
    return start < existingStart + Number(item.duration_minutes) && end > existingStart;
  });
  if (overlaps) {
    return res.status(409).json({ error: "That time overlaps another booking. Please choose a different time." });
  }

  const result = run(
    `INSERT INTO appointments (customer_name, phone, service_id, appointment_date, appointment_time, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [customer_name.trim(), phone.trim(), Number(service_id), appointment_date, appointment_time, String(notes).trim().slice(0, 500)]
  );
  save();
  res.status(201).json(one(APPOINTMENT_QUERY + " WHERE a.id = ?", [result.lastInsertRowid]));
});

router.patch("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid appointment status." });

  const id = Number(req.params.id);
  const result = run("UPDATE appointments SET status = ? WHERE id = ?", [status, id]);
  if (!result.changes) return res.status(404).json({ error: "Appointment not found." });
  save();
  res.json(one(APPOINTMENT_QUERY + " WHERE a.id = ?", [id]));
});

router.delete("/:id", requireAdmin, (req, res) => {
  const result = run("DELETE FROM appointments WHERE id = ?", [Number(req.params.id)]);
  if (!result.changes) return res.status(404).json({ error: "Appointment not found." });
  save();
  res.json({ message: "Appointment deleted." });
});

module.exports = router;
