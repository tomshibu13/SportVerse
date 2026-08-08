const Ground = require("../models/Ground");
const Booking = require("../models/Booking");

// Initial Seed Grounds Data for Database Auto-Seeding
const DEFAULT_SEED_GROUNDS = [
  {
    ground_name: 'Champion Turf Arena',
    ground_location: '700 Stadium Road, City Sports Hub',
    latitude: 19.1943,
    longitude: 72.9702,
    ground_type: 'Artificial Turf (Indoor/Outdoor)',
    ground_image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    categories: ['Football', 'Cricket', 'Turf'],
    price_in_rupees: 1200,
    rating: 4.9,
    status: 'Available',
  },
  {
    ground_name: 'Arena Court Badminton Center',
    ground_location: '42 Bayview Ave, Sports District',
    latitude: 19.2012,
    longitude: 72.9650,
    ground_type: 'Hardwood Court (Indoor)',
    ground_image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    categories: ['Badminton', 'Volleyball'],
    price_in_rupees: 800,
    rating: 4.8,
    status: 'Available',
  },
  {
    ground_name: 'Ace Arena Tennis Club',
    ground_location: '124 Grand Sports Way, Central District',
    latitude: 19.1890,
    longitude: 72.9780,
    ground_type: 'Hard Acrylic Court',
    ground_image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80',
    categories: ['Tennis'],
    price_in_rupees: 1500,
    rating: 4.8,
    status: 'Available',
  },
  {
    ground_name: 'Skyline Sports Complex',
    ground_location: '850 Skyline Blvd, Metro Center',
    latitude: 19.2100,
    longitude: 72.9600,
    ground_type: 'Rubberized Multi-Sport Surface',
    ground_image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
    categories: ['Basketball', 'Volleyball'],
    price_in_rupees: 1000,
    rating: 4.9,
    status: 'Available',
  },
  {
    ground_name: 'Velocity Swim & Aquatic Club',
    ground_location: '105 Aquatic Way, Ocean View',
    latitude: 19.1820,
    longitude: 72.9850,
    ground_type: 'Heated Olympic Swimming Pool',
    ground_image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80',
    categories: ['Swimming'],
    price_in_rupees: 900,
    rating: 4.7,
    status: 'Available',
  },
];

// @desc    Get all grounds from database (with auto-seeding if DB empty)
// @route   GET /api/grounds
// @access  Public
exports.getAllGrounds = async (req, res) => {
  try {
    let grounds = await Ground.find({}).sort({ created_at: -1 });

    if (grounds.length === 0) {
      console.log("🌱 Auto-seeding initial ground records into database...");
      grounds = await Ground.insertMany(
        DEFAULT_SEED_GROUNDS.map((g) => ({ ...g, owner_id: "usr_seed_owner" }))
      );
    }

    return res.status(200).json({
      success: true,
      count: grounds.length,
      grounds: grounds.map((g) => ({
        id: g._id.toString(),
        _id: g._id.toString(),
        owner_id: g.owner_id,
        ground_name: g.ground_name,
        ground_location: g.ground_location,
        address: g.ground_location,
        latitude: g.latitude,
        longitude: g.longitude,
        ground_type: g.ground_type,
        ground_image: g.ground_image,
        categories: g.categories,
        price_in_rupees: g.price_in_rupees,
        priceVal: g.price_in_rupees,
        rating: g.rating,
        status: g.status,
      })),
    });
  } catch (error) {
    console.error("Get All Grounds Error:", error);
    return res.status(500).json({ message: "Failed to fetch grounds from database", error: error.message });
  }
};

// @desc    Get ground details by owner ID from database
// @route   GET /api/grounds/owner/:ownerId
// @access  Public
exports.getGroundByOwner = async (req, res) => {
  try {
    const { ownerId } = req.params;
    let ground = await Ground.findOne({ owner_id: ownerId });

    if (!ground) {
      // Create initial database ground record for new ground owner
      ground = await Ground.create({
        owner_id: ownerId,
        ground_name: "SportVerse Premium Arena",
        ground_location: "700 Stadium Road, City Sports Hub",
        latitude: 19.1943,
        longitude: 72.9702,
        ground_type: "Artificial Turf (Indoor/Outdoor)",
        ground_image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
        categories: ["Football", "Cricket", "Turf"],
        price_in_rupees: 1200,
        rating: 4.9,
        status: "Available",
      });
    }

    return res.status(200).json({
      success: true,
      ground: {
        id: ground._id.toString(),
        _id: ground._id.toString(),
        owner_id: ground.owner_id,
        ground_name: ground.ground_name,
        ground_location: ground.ground_location,
        latitude: ground.latitude,
        longitude: ground.longitude,
        ground_type: ground.ground_type,
        ground_image: ground.ground_image,
        categories: ground.categories,
        price_in_rupees: ground.price_in_rupees,
        rating: ground.rating,
        status: ground.status,
      },
    });
  } catch (error) {
    console.error("Get Ground By Owner Error:", error);
    return res.status(500).json({ message: "Failed to fetch ground details from database", error: error.message });
  }
};

// @desc    Save / Update Ground details in database
// @route   POST /api/grounds
// @access  Public / Private
exports.saveGroundDetails = async (req, res) => {
  try {
    const {
      owner_id,
      ownerId,
      ground_name,
      ground_location,
      latitude,
      longitude,
      ground_type,
      ground_image,
      categories,
      price_in_rupees,
    } = req.body;

    const targetOwnerId = owner_id || ownerId || "default_owner";

    if (!ground_name || !ground_location) {
      return res.status(400).json({ message: "Ground name and location address are required." });
    }

    let ground = await Ground.findOne({ owner_id: targetOwnerId });

    if (ground) {
      ground.ground_name = ground_name.trim();
      ground.ground_location = ground_location.trim();
      if (latitude) ground.latitude = Number(latitude);
      if (longitude) ground.longitude = Number(longitude);
      if (ground_type) ground.ground_type = ground_type;
      if (ground_image) ground.ground_image = ground_image;
      if (Array.isArray(categories)) ground.categories = categories;
      if (price_in_rupees) ground.price_in_rupees = Number(price_in_rupees);
      await ground.save();
    } else {
      ground = await Ground.create({
        owner_id: targetOwnerId,
        ground_name: ground_name.trim(),
        ground_location: ground_location.trim(),
        latitude: latitude ? Number(latitude) : 19.1943,
        longitude: longitude ? Number(longitude) : 72.9702,
        ground_type: ground_type || "Artificial Turf (Indoor/Outdoor)",
        ground_image: ground_image || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
        categories: Array.isArray(categories) ? categories : ["Football", "Cricket", "Turf"],
        price_in_rupees: price_in_rupees ? Number(price_in_rupees) : 1200,
        rating: 4.9,
        status: "Available",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ground details saved successfully in database!",
      ground: {
        id: ground._id.toString(),
        _id: ground._id.toString(),
        owner_id: ground.owner_id,
        ground_name: ground.ground_name,
        ground_location: ground.ground_location,
        latitude: ground.latitude,
        longitude: ground.longitude,
        ground_type: ground.ground_type,
        ground_image: ground.ground_image,
        categories: ground.categories,
        price_in_rupees: ground.price_in_rupees,
        rating: ground.rating,
        status: ground.status,
      },
    });
  } catch (error) {
    console.error("Save Ground Details Error:", error);
    return res.status(500).json({ message: "Failed to save ground details to database", error: error.message });
  }
};

// @desc    Get ground bookings from database
// @route   GET /api/grounds/owner/:ownerId/bookings
// @access  Public
exports.getGroundBookings = async (req, res) => {
  try {
    const { ownerId } = req.params;
    let bookings = await Booking.find({ owner_id: ownerId }).sort({ created_at: -1 });

    if (bookings.length === 0) {
      // Seed default initial database bookings for the ground
      bookings = await Booking.insertMany([
        {
          ground_id: "g1",
          owner_id: ownerId,
          customer_name: "Rahul Sharma",
          sport: "Football",
          booking_time: "Today, 06:00 PM - 07:00 PM",
          amount: "₹1200",
          status: "Confirmed",
        },
        {
          ground_id: "g1",
          owner_id: ownerId,
          customer_name: "Vikram Singh (Ace Club)",
          sport: "Cricket",
          booking_time: "Today, 08:00 PM - 10:00 PM",
          amount: "₹2400",
          status: "Confirmed",
        },
        {
          ground_id: "g1",
          owner_id: ownerId,
          customer_name: "Ananya Roy",
          sport: "Badminton",
          booking_time: "Tomorrow, 07:00 AM - 08:00 AM",
          amount: "₹1200",
          status: "Pending",
        },
      ]);
    }

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings: bookings.map((b) => ({
        id: b._id.toString(),
        customer: b.customer_name,
        sport: b.sport,
        time: b.booking_time,
        amount: b.amount,
        status: b.status,
      })),
    });
  } catch (error) {
    console.error("Get Bookings Error:", error);
    return res.status(500).json({ message: "Failed to fetch bookings from database", error: error.message });
  }
};

// @desc    Create a new booking in database
// @route   POST /api/grounds/bookings
// @access  Public
exports.createBooking = async (req, res) => {
  try {
    const { ground_id, owner_id, customer_name, sport, booking_time, amount } = req.body;

    const booking = await Booking.create({
      ground_id: ground_id || "g1",
      owner_id: owner_id || "default_owner",
      customer_name: customer_name || "Guest Athlete",
      sport: sport || "Football",
      booking_time: booking_time || "Today, 05:00 PM - 06:00 PM",
      amount: amount || "₹1200",
      status: "Confirmed",
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully in database!",
      booking: {
        id: booking._id.toString(),
        customer: booking.customer_name,
        sport: booking.sport,
        time: booking.booking_time,
        amount: booking.amount,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error("Create Booking Error:", error);
    return res.status(500).json({ message: "Failed to create booking in database", error: error.message });
  }
};
