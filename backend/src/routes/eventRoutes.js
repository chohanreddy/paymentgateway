const express = require("express");

const {
  createEvent,
  getEvents,
  getEventById,
  myEvents,
  recordQrVisit,
  getOrganizerDashboard
} = require("../controllers/eventController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { qrVisitRateLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.get("/", getEvents);
router.get(
  "/organizer/dashboard",
  protect,
  authorizeRoles("organizer", "admin"),
  getOrganizerDashboard
);
router.get("/my-events", protect, authorizeRoles("organizer", "admin"), myEvents);
router.post("/:id/qr-visit", qrVisitRateLimiter, recordQrVisit);
router.get("/:id", getEventById);

router.post(
  "/",
  protect,
  authorizeRoles("organizer", "admin"),
  createEvent
);

module.exports = router;