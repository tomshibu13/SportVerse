const express = require("express");
const router = express.Router();

const groundController = require("../controllers/groundController");

// Public Ground Routes
router.get("/", groundController.getAllGrounds);
router.post("/", groundController.saveGroundDetails);
router.get("/owner/:ownerId", groundController.getGroundByOwner);
router.get("/owner/:ownerId/bookings", groundController.getGroundBookings);
router.post("/bookings", groundController.createBooking);

module.exports = router;
