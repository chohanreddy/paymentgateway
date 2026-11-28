const express = require("express");
const {
  register,
  login,
  getProfile
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const { authRateLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post("/register", authRateLimiter, register);
router.post("/login", authRateLimiter, login);
router.get("/profile", protect, getProfile);

module.exports = router;