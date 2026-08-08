-- SQL Schema Definition for SportVerse Database

-- Table 1: Tbl_users
CREATE TABLE IF NOT EXISTS Tbl_users (
    user_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique user identifier',
    full_name VARCHAR(100) NOT NULL COMMENT 'Full name of the user',
    email VARCHAR(150) NOT NULL UNIQUE COMMENT 'Email address',
    password VARCHAR(255) NOT NULL COMMENT 'Encrypted password',
    role ENUM('User', 'GroundOwner', 'ShopOwner', 'Admin') NOT NULL DEFAULT 'User' COMMENT 'Role of the user',
    phone VARCHAR(15) NULL COMMENT 'Contact number',
    profile_image VARCHAR(255) NULL COMMENT 'Profile image path or URL',
    platform_fee_paid BOOLEAN DEFAULT FALSE COMMENT 'Whether owner has paid platform fee',
    platform_fee_amount DECIMAL(10,2) DEFAULT 500.00 COMMENT 'Platform registration fee in INR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration date'
);

-- Table 2: Tbl_sports
CREATE TABLE IF NOT EXISTS Tbl_sports (
    sport_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique sport identifier',
    sport_name VARCHAR(100) NOT NULL UNIQUE COMMENT 'Name of the sport',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp'
);

-- Table 3: Tbl_grounds
CREATE TABLE IF NOT EXISTS Tbl_grounds (
    ground_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique ground identifier',
    owner_id INT NOT NULL COMMENT 'Ground owner',
    sport_id INT NULL COMMENT 'Sport type',
    ground_name VARCHAR(150) NOT NULL COMMENT 'Ground name',
    address TEXT NOT NULL COMMENT 'Ground address',
    latitude DECIMAL(10,8) NOT NULL COMMENT 'Latitude',
    longitude DECIMAL(11,8) NOT NULL COMMENT 'Longitude',
    price_per_hour DECIMAL(10,2) NOT NULL COMMENT 'Booking price',
    rating DECIMAL(2,1) DEFAULT 0.0 COMMENT 'Average rating',
    status ENUM('Available','Unavailable') DEFAULT 'Available' COMMENT 'Ground availability',
    FOREIGN KEY (owner_id) REFERENCES Tbl_users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (sport_id) REFERENCES Tbl_sports(sport_id) ON DELETE SET NULL
);

-- Table 4: Tbl_ground_images
CREATE TABLE IF NOT EXISTS Tbl_ground_images (
    image_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Image identifier',
    ground_id INT NOT NULL COMMENT 'Associated ground',
    image_url VARCHAR(255) NOT NULL COMMENT 'Ground image',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Upload date',
    FOREIGN KEY (ground_id) REFERENCES Tbl_grounds(ground_id) ON DELETE CASCADE
);

-- Table 5: Tbl_booking_slots
CREATE TABLE IF NOT EXISTS Tbl_booking_slots (
    slot_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Slot identifier',
    ground_id INT NOT NULL COMMENT 'Ground',
    slot_date DATE NOT NULL COMMENT 'Booking date',
    start_time TIME NOT NULL COMMENT 'Start time',
    end_time TIME NOT NULL COMMENT 'End time',
    status ENUM('Available','Booked') DEFAULT 'Available' COMMENT 'Slot status',
    FOREIGN KEY (ground_id) REFERENCES Tbl_grounds(ground_id) ON DELETE CASCADE
);

-- Table 6: Tbl_bookings
CREATE TABLE IF NOT EXISTS Tbl_bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Booking identifier',
    user_id INT NOT NULL COMMENT 'User',
    ground_id INT NOT NULL COMMENT 'Ground',
    slot_id INT NOT NULL COMMENT 'Booked slot',
    booking_date DATE NOT NULL COMMENT 'Booking date',
    total_amount DECIMAL(10,2) NOT NULL COMMENT 'Booking amount',
    payment_status ENUM('Pending','Paid','Cancelled') DEFAULT 'Pending' COMMENT 'Payment status',
    FOREIGN KEY (user_id) REFERENCES Tbl_users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (ground_id) REFERENCES Tbl_grounds(ground_id) ON DELETE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES Tbl_booking_slots(slot_id) ON DELETE CASCADE
);
