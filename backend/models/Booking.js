const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    ground_id: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      ref: "Ground",
    },
    owner_id: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    customer_name: {
      type: String,
      required: true,
    },
    sport: {
      type: String,
      required: true,
    },
    booking_time: {
      type: String,
      required: true,
    },
    amount: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Confirmed", "Pending", "Cancelled"],
      default: "Confirmed",
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: false,
    },
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
