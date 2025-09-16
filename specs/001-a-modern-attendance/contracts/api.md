# API Contracts

## Authentication

### POST /api/auth/login
```typescript
interface LoginRequest {
  email: string;
  password: string;
  deviceId?: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}
```

### POST /api/auth/register-device
```typescript
interface RegisterDeviceRequest {
  deviceId: string;
  deviceType: string;
}

interface RegisterDeviceResponse {
  success: boolean;
  device: {
    id: string;
    isAuthorized: boolean;
  };
}
```

## Attendance

### POST /api/attendance/clock-in
```typescript
interface ClockInRequest {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  deviceId: string;
  timestamp: string;
}

interface ClockInResponse {
  success: boolean;
  record: {
    id: string;
    timeIn: string;
    location: {
      id: string;
      name: string;
    };
  };
}
```

### POST /api/attendance/clock-out
```typescript
interface ClockOutRequest {
  recordId: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  deviceId: string;
  timestamp: string;
}

interface ClockOutResponse {
  success: boolean;
  record: {
    id: string;
    timeIn: string;
    timeOut: string;
    duration: number; // minutes
  };
}
```

### GET /api/attendance/status
```typescript
interface AttendanceStatusResponse {
  isClockedIn: boolean;
  currentRecord?: {
    id: string;
    timeIn: string;
    location: {
      id: string;
      name: string;
    };
  };
}
```

## Reports

### POST /api/reports/generate
```typescript
interface GenerateReportRequest {
  type: ReportType;
  format: ReportFormat;
  parameters: {
    startDate: string;
    endDate: string;
    userId?: string;
    departmentId?: string;
  };
}

interface GenerateReportResponse {
  success: boolean;
  report: {
    id: string;
    status: ReportStatus;
    url?: string;
  };
}
```

### GET /api/reports/status/:id
```typescript
interface ReportStatusResponse {
  id: string;
  status: ReportStatus;
  progress?: number;
  url?: string;
  error?: string;
}
```

## Location Management

### GET /api/locations
```typescript
interface Location {
  id: string;
  name: string;
  address: string;
  boundary: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  radius: number;
}

interface GetLocationsResponse {
  locations: Location[];
}
```

### POST /api/locations/verify
```typescript
interface VerifyLocationRequest {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  locationId: string;
}

interface VerifyLocationResponse {
  isWithinBoundary: boolean;
  distance?: number; // meters from boundary
}
```

## Dashboard

### GET /api/dashboard/stats
```typescript
interface DashboardStatsResponse {
  present: number;
  absent: number;
  late: number;
  earlyDepartures: number;
  departments: {
    id: string;
    name: string;
    presentCount: number;
    totalCount: number;
  }[];
  weeklyTrend: {
    date: string;
    present: number;
    absent: number;
  }[];
}
```

## Error Responses

### Standard Error Response
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

### Common Error Codes
```typescript
enum ErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_LOCATION = 'INVALID_LOCATION',
  DEVICE_NOT_REGISTERED = 'DEVICE_NOT_REGISTERED',
  ALREADY_CLOCKED_IN = 'ALREADY_CLOCKED_IN',
  NOT_CLOCKED_IN = 'NOT_CLOCKED_IN',
  LOCATION_SPOOFING_DETECTED = 'LOCATION_SPOOFING_DETECTED',
  REPORT_GENERATION_FAILED = 'REPORT_GENERATION_FAILED',
  INVALID_PARAMETERS = 'INVALID_PARAMETERS',
}
```