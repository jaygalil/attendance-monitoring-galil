-- Create User table
CREATE TABLE `User` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `position` VARCHAR(191) NOT NULL,
  `department` VARCHAR(191) NOT NULL,
  `role` ENUM('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'MANAGER', 'EMPLOYEE') NOT NULL,
  `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`)
);

-- Create Location table
CREATE TABLE `Location` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `address` VARCHAR(191) NOT NULL,
  `boundary` JSON NOT NULL,
  `radius` FLOAT NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`)
);

-- Create AttendanceRecord table
CREATE TABLE `AttendanceRecord` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `locationId` VARCHAR(191) NOT NULL,
  `timeIn` DATETIME(3) NOT NULL,
  `timeOut` DATETIME(3),
  `coordinates` JSON NOT NULL,
  `type` ENUM('REGULAR', 'OVERTIME', 'LEAVE') NOT NULL,
  `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL,
  `verifiedBy` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId_timeIn` (`userId`, `timeIn`),
  KEY `locationId_timeIn` (`locationId`, `timeIn`),
  FOREIGN KEY (`userId`) REFERENCES `User`(`id`),
  FOREIGN KEY (`locationId`) REFERENCES `Location`(`id`)
);

-- Create Device table
CREATE TABLE `Device` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `deviceId` VARCHAR(191) NOT NULL,
  `deviceType` VARCHAR(191) NOT NULL,
  `lastSeen` DATETIME(3) NOT NULL,
  `isAuthorized` BOOLEAN NOT NULL DEFAULT false,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Device_deviceId_key` (`deviceId`),
  FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
);

-- Create Report table
CREATE TABLE `Report` (
  `id` VARCHAR(191) NOT NULL,
  `type` ENUM('CSC_FORM_48', 'ATTENDANCE_SUMMARY', 'DEPARTMENT_SUMMARY') NOT NULL,
  `parameters` JSON NOT NULL,
  `generatedBy` VARCHAR(191) NOT NULL,
  `format` ENUM('PDF', 'EXCEL') NOT NULL,
  `status` ENUM('GENERATING', 'COMPLETED', 'FAILED') NOT NULL,
  `url` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`)
);