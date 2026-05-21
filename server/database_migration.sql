-- Run this in pgAdmin Query Tool

-- 1. Create users table (already done, but safe to run again)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create reports table with GPS columns added
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255),
  description TEXT,
  location VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Warning',
  lat DECIMAL(10, 8),    -- GPS latitude
  lng DECIMAL(11, 8),    -- GPS longitude
  user_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. If reports table already exists, just add the new GPS columns
ALTER TABLE reports ADD COLUMN IF NOT EXISTS lat DECIMAL(10, 8);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS lng DECIMAL(11, 8);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id);
