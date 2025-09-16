-- Create database
CREATE DATABASE IF NOT EXISTS attendance_monitoring;
USE attendance_monitoring;

-- Create user table
CREATE TABLE IF NOT EXISTS User (
    id VARCHAR(191) PRIMARY KEY,
    email VARCHAR(191) UNIQUE NOT NULL,
    password VARCHAR(191) NOT NULL,
    name VARCHAR(191) NOT NULL,
    position VARCHAR(191) NOT NULL,
    department VARCHAR(191) NOT NULL,
    role VARCHAR(191) NOT NULL DEFAULT 'USER',
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL
);

-- Create device table
CREATE TABLE IF NOT EXISTS Device (
    id VARCHAR(191) PRIMARY KEY,
    userId VARCHAR(191) NOT NULL,
    name VARCHAR(191) NOT NULL,
    fingerprint VARCHAR(191) NOT NULL,
    userAgent VARCHAR(191) NOT NULL,
    lastUsed DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- Create location table
CREATE TABLE IF NOT EXISTS Location (
    id VARCHAR(191) PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    radius INTEGER NOT NULL,
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL
);

-- Create attendance record table
CREATE TABLE IF NOT EXISTS AttendanceRecord (
    id VARCHAR(191) PRIMARY KEY,
    userId VARCHAR(191) NOT NULL,
    clockIn DATETIME(3) NOT NULL,
    clockOut DATETIME(3),
    locationName VARCHAR(191) NOT NULL,
    clockInLatitude DOUBLE NOT NULL,
    clockInLongitude DOUBLE NOT NULL,
    clockOutLatitude DOUBLE,
    clockOutLongitude DOUBLE,
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_device_user ON Device(userId);
CREATE INDEX idx_device_fingerprint ON Device(fingerprint);
CREATE INDEX idx_attendance_user ON AttendanceRecord(userId);
CREATE INDEX idx_attendance_clockin ON AttendanceRecord(clockIn);