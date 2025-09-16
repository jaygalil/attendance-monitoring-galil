# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a Next.js-based attendance monitoring system that uses geolocation and geofencing to track employee attendance. The system features role-based access control, real-time location tracking, and comprehensive reporting capabilities.

### Key Technologies
- **Framework**: Next.js 15 (Pages Router)
- **Database**: MySQL with Prisma ORM
- **Authentication**: NextAuth.js + JWT
- **UI**: React + TypeScript + Tailwind CSS + Headless UI
- **Maps**: Leaflet.js for location visualization
- **Geolocation**: Browser Geolocation API with custom geofencing logic

## Essential Development Commands

### Setup and Installation
```bash
# Install dependencies
npm install

# Set up Prisma (after setting DATABASE_URL in .env)
npx prisma generate
npx prisma db push
npx prisma db seed
```

### Development Workflow
```bash
# Start development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

### Database Management
```bash
# Generate Prisma client after schema changes
npx prisma generate

# Push schema changes to database
npx prisma db push

# View database in browser
npx prisma studio

# Reset database and reseed
npx prisma db push --force-reset
npx prisma db seed

# Run specific migration
npx prisma migrate dev --name migration-name
```

### Testing Single Components
Since this project doesn't have tests set up yet, to test individual features:
```bash
# Test specific API endpoint
curl -X POST http://localhost:3000/api/attendance/clock -H "Content-Type: application/json" -d '{"latitude": 40.7128, "longitude": -74.0060, "locationName": "Main Office", "type": "in"}'

# Test authentication flow
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email": "admin@example.com", "password": "admin123"}'
```

## Architecture and Key Patterns

### Application Structure
The application follows Next.js Pages Router convention with a clear separation of concerns:

```
src/
├── components/          # Reusable UI components organized by feature
│   ├── attendance/      # Clock in/out, history components
│   ├── auth/           # Login, register forms
│   ├── layout/         # Dashboard layout with navigation
│   ├── locations/      # Location management, map components
│   ├── profile/        # User profile management
│   └── reports/        # Report generation components
├── pages/
│   ├── api/            # API routes (backend logic)
│   ├── dashboard/      # Protected dashboard pages
│   └── auth/           # Authentication pages
├── lib/                # Core utilities and configurations
├── utils/              # Business logic utilities
└── styles/             # Global styles
```

### Core Architecture Patterns

#### 1. Database Architecture
- **Multi-tenant**: Users belong to departments with role-based permissions
- **Geofencing**: Locations have boundary polygons and radius-based validation
- **Audit Trail**: All attendance records include coordinates and timestamps
- **Device Tracking**: Each user can have multiple authorized devices

#### 2. Authentication Flow
- JWT-based authentication with NextAuth.js
- Middleware protection for API routes (`src/middleware.ts`)
- User roles: SUPER_ADMIN, DEPARTMENT_ADMIN, MANAGER, EMPLOYEE
- Session management with automatic token refresh

#### 3. Geolocation System
- **Location Utilities** (`src/utils/location.ts`): Distance calculations, geofence validation
- **Real-time Tracking**: Browser Geolocation API with high accuracy settings
- **Geofence Logic**: Haversine formula for distance calculations
- **Multi-location Support**: Users can check in/out at different authorized locations

#### 4. Data Flow Patterns
- **API Routes**: RESTful endpoints in `/api` with error handling and validation
- **Prisma Integration**: Single database client instance with global connection management
- **State Management**: React hooks for local state, server state via API calls
- **Form Handling**: React Hook Form for form validation and submission

### Critical Files to Understand

#### Database Schema (`prisma/schema.prisma`)
- Defines user roles, attendance records, locations, and device management
- Uses MySQL with JSON fields for flexible coordinate storage
- Includes comprehensive indexes for performance

#### Middleware (`src/middleware.ts`)
- Handles JWT token validation for all API routes except auth endpoints
- Injects user context into request headers for downstream handlers
- Critical for security - all API endpoints depend on this

#### Location System (`src/utils/location.ts`)
- Core geofencing logic using Haversine distance formula
- Geolocation browser API wrapper with error handling
- Distance formatting and validation utilities

#### Dashboard Layout (`src/components/layout/DashboardLayout.tsx`)
- Main application shell with responsive sidebar navigation
- Handles mobile/desktop navigation states
- Contains the primary navigation structure

### Important Development Notes

#### Environment Setup
- Requires `DATABASE_URL` environment variable for MySQL connection
- NextAuth configuration needs `NEXTAUTH_URL` and `NEXTAUTH_SECRET`
- Prisma client generates to `src/generated/prisma` (custom output path)

#### Database Seeding
- Default admin account: `admin@example.com / admin123`
- Default user account: `user@example.com / user123`
- Sample location at NYC coordinates (40.7128, -74.0060) with 100m radius

#### API Authentication
- Most API endpoints require `Authorization: Bearer <token>` header
- Auth endpoints (`/api/auth/*`) are excluded from middleware protection
- User ID and role are available in request headers after middleware processing

#### Geolocation Considerations
- Requires HTTPS in production for browser geolocation API
- Location accuracy depends on device capabilities and user permissions
- Geofence validation happens both client-side (UX) and server-side (security)

### Development Patterns

#### Adding New Features
1. **Database First**: Update Prisma schema, then run `npx prisma db push`
2. **API Layer**: Create API routes with proper error handling and validation
3. **Components**: Build React components with TypeScript interfaces
4. **Integration**: Connect components to API endpoints using standard fetch patterns

#### Common Tasks
- **New User Role**: Update `UserRole` enum in Prisma schema and regenerate client
- **New Location**: Add through `/api/locations` endpoint with boundary coordinates
- **New Report Type**: Extend `ReportType` enum and implement in `/api/reports`
- **Device Management**: Use `/api/profile/devices` endpoints for authorization

#### Geographic Features
- All location-based features use the utilities in `src/utils/location.ts`
- Coordinate system is standard GPS (WGS84) with latitude/longitude pairs
- Distance calculations are accurate for short distances (< 100km typical use case)
