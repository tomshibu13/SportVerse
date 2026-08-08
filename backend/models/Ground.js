const mongoose = require("mongoose");

const groundSchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      ref: "User",
    },
    ground_name: {
      type: String,
      required: true,
      trim: true,
    },
    ground_location: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      default: 19.1943,
    },
    longitude: {
      type: Number,
      default: 72.9702,
    },
    ground_type: {
      type: String,
      default: "Artificial Turf (Indoor/Outdoor)",
    },
    ground_image: {
      type: String,
      default: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    },
    categories: {
      type: [String],
      default: ["Football", "Cricket", "Turf"],
    },
    price_in_rupees: {
      type: Number,
      default: 1200,
    },
    rating: {
      type: Number,
      default: 4.9,
    },
    status: {
      type: String,
      enum: ["Available", "Unavailable", "Maintenance"],
      default: "Available",
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

module.exports = mongoose.model("Ground", groundSchema);
