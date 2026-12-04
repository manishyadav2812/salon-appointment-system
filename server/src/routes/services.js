const express = require("express");
const { rows } = require("../db");

const router = express.Router();

router.get("/", (_req, res) => {
  res.json(rows("SELECT * FROM services ORDER BY id"));
});

module.exports = router;
