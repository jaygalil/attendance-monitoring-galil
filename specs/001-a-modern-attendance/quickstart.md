# Quickstart Guide: Modern Attendance Monitoring System

## Prerequisites

### Required Software
- Node.js 18+ LTS
- MySQL 8.0+
- Git

### Environment Setup
1. Clone the repository
```bash
git clone [repository-url]
cd attendance_monitoring
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/attendance_db"

# Authentication
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="24h"

# Geofencing
DEFAULT_GEOFENCE_RADIUS=100 # meters
LOCATION_UPDATE_INTERVAL=60000 # milliseconds

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. Initialize the database
```bash
npx prisma db push
npx prisma db seed
```

## Development Workflow

### Start Development Server
```bash
npm run dev
```
Access the application at http://localhost:3000

### Running Tests
```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### Database Management
```bash
# Generate Prisma client
npm run db:generate

# Apply migrations
npm run db:migrate

# Reset database (development only)
npm run db:reset
```

## Key Features

### Location Services
- Geofencing is active by default
- Test coordinates provided in `.env.example`
- Mock location detection enabled in development

### Offline Support
- Service Worker registration automatic
- Data syncs when connection restored
- Test offline mode with DevTools

### Report Generation
- Templates in `/templates` directory
- Test data provided for development
- PDF generation requires additional setup

## Common Tasks

### Adding a New Location
1. Access admin dashboard
2. Navigate to Locations
3. Use map interface to draw boundary
4. Save location details

### Generating CSC Form 48
1. Navigate to Reports
2. Select CSC Form 48
3. Choose date range and employee
4. Select export format (Excel/PDF)

### Managing Users
1. Access admin dashboard
2. Navigate to Users
3. Add/Edit user details
4. Assign roles and departments

## Troubleshooting

### Location Issues
1. Check browser location permissions
2. Verify GPS signal
3. Confirm geofence configuration

### Database Connection
1. Verify MySQL service running
2. Check connection string
3. Confirm database exists

### Report Generation
1. Verify template access
2. Check file permissions
3. Confirm data availability

## Next Steps

1. Review `research.md` for technical details
2. Explore `data-model.md` for schema information
3. Check `contracts/` for API documentation
4. Follow development tasks in `tasks.md`

## Support

- Technical issues: Open GitHub issue
- Documentation: Check `/docs` directory
- Questions: Contact development team