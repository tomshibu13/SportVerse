const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/pay-platform-fee", authController.payPlatformFee);

// Admin Routes
router.get("/users", authController.getAllUsers);
router.put("/users/:id/role", authController.updateUserRole);
router.delete("/users/:id", authController.deleteUser);

module.exports = router;