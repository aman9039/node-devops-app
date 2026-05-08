const express = require("express");

const env = require("../config/env");

const router = express.Router();
const startedAt = new Date().toISOString();

router.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: env.appName,
    environment: env.nodeEnv,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    startedAt
  });
});

module.exports = router;
