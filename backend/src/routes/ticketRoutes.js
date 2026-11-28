const express = require("express");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { checkInRateLimiter } = require("../middleware/rateLimiters");
const {
  getMyTickets,
  getTicket,
  checkInTicket
} = require("../controllers/ticketController");

const router = express.Router();

router.get("/my-tickets", protect, getMyTickets);
router.post(
  "/check-in",
  protect,
  authorizeRoles("organizer", "admin"),
  checkInRateLimiter,
  checkInTicket
);
router.get("/:ticketReference", protect, getTicket);

module.exports = router;
