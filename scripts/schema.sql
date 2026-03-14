-- LankaBus PostgreSQL Schema
-- Run this on your NeonDB database to initialize all tables

-- Users table (replaces Firebase Auth + Firestore users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  phone VARCHAR(50),
  photo_url TEXT,
  role VARCHAR(50) DEFAULT 'passenger' CHECK (role IN ('passenger', 'driver', 'owner', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Routes table
CREATE TABLE IF NOT EXISTS routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  start_city VARCHAR(255) NOT NULL,
  end_city VARCHAR(255) NOT NULL,
  fare DECIMAL(10, 2) NOT NULL DEFAULT 0,
  stops TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buses table
CREATE TABLE IF NOT EXISTS buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES users(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  seats INTEGER DEFAULT 50,
  license_info VARCHAR(255),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
  seats INTEGER[] NOT NULL DEFAULT '{}',
  travel_date DATE NOT NULL,
  fare DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status VARCHAR(50) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  passenger_name VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feedback / Contact table
CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  email VARCHAR(255) NOT NULL,
  category VARCHAR(50) CHECK (category IN ('complaint', 'feedback', 'support')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Driver alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_driver_id UUID REFERENCES users(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Owner earnings table (10% revenue share per booking)
CREATE TABLE IF NOT EXISTS owner_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  route VARCHAR(255),
  travel_date DATE,
  seat_count INTEGER DEFAULT 0,
  gross_fare DECIMAL(10, 2) DEFAULT 0,
  percentage DECIMAL(5, 2) DEFAULT 10,
  amount DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_bus_id ON bookings(bus_id);
CREATE INDEX IF NOT EXISTS idx_bookings_travel_date ON bookings(travel_date);
CREATE INDEX IF NOT EXISTS idx_buses_driver_id ON buses(driver_id);
CREATE INDEX IF NOT EXISTS idx_buses_owner_id ON buses(owner_id);
CREATE INDEX IF NOT EXISTS idx_buses_route_id ON buses(route_id);
CREATE INDEX IF NOT EXISTS idx_owner_earnings_owner_id ON owner_earnings(owner_id);
CREATE INDEX IF NOT EXISTS idx_alerts_driver_id ON alerts(from_driver_id);

-- Seed data: Sample Sri Lanka bus routes
INSERT INTO routes (start_city, end_city, fare, stops) VALUES
  ('Colombo', 'Kandy', 220, ARRAY['Kadawatha', 'Nittambuwa', 'Kegalle', 'Mawanella']),
  ('Colombo', 'Galle', 180, ARRAY['Panadura', 'Kalutara', 'Bentota', 'Ambalangoda']),
  ('Colombo', 'Jaffna', 850, ARRAY['Dambulla', 'Vavuniya', 'Kilinochchi']),
  ('Colombo', 'Anuradhapura', 450, ARRAY['Kurunegala', 'Dambulla']),
  ('Kandy', 'Nuwara Eliya', 120, ARRAY['Peradeniya', 'Gampola', 'Nawalapitiya']),
  ('Colombo', 'Negombo', 80, ARRAY['Wattala', 'Ja-Ela']),
  ('Galle', 'Matara', 60, ARRAY['Habaraduwa', 'Weligama']),
  ('Colombo', 'Ratnapura', 160, ARRAY['Avissawella', 'Kuruwita'])
ON CONFLICT DO NOTHING;
