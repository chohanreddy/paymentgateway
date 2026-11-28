const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: process.env.FRONTEND_URL || "http://127.0.0.1:5173" }));
  app.use(express.json({ limit: "20kb" }));
  app.use(express.urlencoded({ extended: false, limit: "10kb" }));
  app.get("/api/health", async (_req, res) => {
    try { await sequelize.authenticate(); res.json({ status: "ok" }); }
    catch { res.status(503).json({ status: "database_unavailable" }); }
  });
  app.use("/api/auth", require("./routes/authRoutes"));
  app.use("/api/venues", require("./routes/venueRoutes"));
  app.use("/api/events", require("./routes/eventRoutes"));
  app.use("/api/bookings", require("./routes/bookingRoutes"));
  app.use("/api/payments", require("./routes/paymentRoutes"));
  app.use("/api/tickets", require("./routes/ticketRoutes"));
  app.use("/api/admin", require("./routes/adminRoutes"));
  app.use("/api/reviews", require("./routes/reviewRoutes"));
  return app;
}

module.exports = { createApp };
