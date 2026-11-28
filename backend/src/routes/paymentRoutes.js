const express = require("express");

const {
  createPayment,
  myPayments,
  getAllPayments,
  getPaymentStatus,
  processMollieWebhook
} = require("../controllers/paymentController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/webhook", processMollieWebhook);
router.post("/", protect, createPayment);
router.get("/status/:bookingReference", protect, getPaymentStatus);
router.get("/my-payments", protect, myPayments);

router.get(
  "/",
  protect,
  authorizeRoles("admin", "payment_manager"),
  getAllPayments
);

module.exports = router;