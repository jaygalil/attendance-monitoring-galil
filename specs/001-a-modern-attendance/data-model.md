# Data Model: Modern Attendance Monitoring System

## Database Schema

### Users
```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  name          String
  position      String
  department    String
  role          UserRole
  status        UserStatus
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  attendance    AttendanceRecord[]
  devices       Device[]
}

enum UserRole {
  SUPER_ADMIN
  DEPARTMENT_ADMIN
  MANAGER
  EMPLOYEE
}

enum UserStatus {
  ACTIVE
  INACTIVE
}
```

### Location Management
```prisma
model Location {
  id            String    @id @default(uuid())
  name          String
  address       String
  boundary      Json      // Polygon coordinates
  radius        Float     // Meters
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  attendance    AttendanceRecord[]
}
```

### Attendance Records
```prisma
model AttendanceRecord {
  id            String    @id @default(uuid())
  userId        String
  locationId    String
  timeIn        DateTime
  timeOut       DateTime?
  coordinates   Json      // { lat: number, lng: number }
  type          RecordType
  status        RecordStatus
  verifiedBy    String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  user          User      @relation(fields: [userId], references: [id])
  location      Location  @relation(fields: [locationId], references: [id])
}

enum RecordType {
  REGULAR
  OVERTIME
  LEAVE
}

enum RecordStatus {
  PENDING
  APPROVED
  REJECTED
}
```

### Device Management
```prisma
model Device {
  id            String    @id @default(uuid())
  userId        String
  deviceId      String    @unique
  deviceType    String
  lastSeen      DateTime
  isAuthorized  Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  user          User      @relation(fields: [userId], references: [id])
}
```

### Reports
```prisma
model Report {
  id            String    @id @default(uuid())
  type          ReportType
  parameters    Json
  generatedBy   String
  format        ReportFormat
  status        ReportStatus
  url           String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum ReportType {
  CSC_FORM_48
  ATTENDANCE_SUMMARY
  DEPARTMENT_SUMMARY
}

enum ReportFormat {
  PDF
  EXCEL
}

enum ReportStatus {
  GENERATING
  COMPLETED
  FAILED
}
```

## Relationships

1. **User → AttendanceRecord**
   - One-to-Many relationship
   - Each user can have multiple attendance records
   - Cascade delete not enabled (records preserved)

2. **Location → AttendanceRecord**
   - One-to-Many relationship
   - Each location can have multiple attendance records
   - Cascade delete not enabled

3. **User → Device**
   - One-to-Many relationship
   - Each user can have multiple registered devices
   - Cascade delete enabled

## Indexes

### Performance Indexes
```sql
-- Users
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_department ON users(department);

-- Attendance Records
CREATE INDEX idx_attendance_user_time ON attendance_records(userId, timeIn);
CREATE INDEX idx_attendance_location_time ON attendance_records(locationId, timeIn);

-- Locations
CREATE SPATIAL INDEX idx_location_boundary ON locations(boundary);

-- Devices
CREATE INDEX idx_device_user ON devices(userId);
CREATE INDEX idx_device_deviceId ON devices(deviceId);
```

### Constraints
1. Users must have unique email addresses
2. Device IDs must be unique across all users
3. Attendance records must have valid user and location references
4. Time out must be after time in when present
5. Reports must have valid parameters JSON structure

## Data Migration Strategy

### Initial Setup
1. Create tables in order of dependencies
2. Add indexes after initial data load
3. Enable foreign key constraints last

### Version Updates
1. Use Prisma migrations
2. Support rollback procedures
3. Maintain data integrity during updates

## Backup Strategy

### Regular Backups
1. Full daily backup
2. Incremental hourly backups
3. Transaction log backups every 15 minutes

### Retention Policy
1. Daily backups: 30 days
2. Weekly backups: 3 months
3. Monthly backups: 1 year