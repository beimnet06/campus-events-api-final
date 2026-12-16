# Campus Events API

**Developer:** Beimnet Tariku Feyissa

A RESTful Campus Events API built with NestJS and TypeScript. The application provides event management, JWT authentication, role-based authorization, and image upload functionality.

## Features

### Authentication
- User registration and login
- Argon2 password hashing
- JWT access tokens (15 minutes)
- Refresh tokens (7 days)
- Refresh-token rotation and logout
- Protected routes using global JWT authentication
- Public routes using `@Public()`

### Event Management
- Create, retrieve, and update events
- Retrieve upcoming events
- Event session management
- Event filtering and pagination
- Event publishing status
- Event image URL integration

### Authorization
- ADMIN, ORGANIZER, and STUDENT roles
- Role-based access control
- Event ownership verification
- ADMIN can manage all events
- ORGANIZER can manage their own events
- STUDENT access restrictions

### Image Uploads
- Upload event images using Multer
- JPEG, PNG, and WebP support
- Maximum file size: 5 MB
- Unique image filenames
- Serve uploaded images through public URLs
- Delete uploaded images (ADMIN and ORGANIZER roles)

### Additional Features
- DTO validation using class-validator
- Global exception handling
- Logger middleware
- Request timing interceptor
- API key guard
- Helmet security headers
- CORS configuration
- Swagger API documentation

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh tokens |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### Events

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | Get events |
| GET | `/api/events/upcoming` | Get upcoming events |
| GET | `/api/events/:id` | Get event details |
| GET | `/api/events/:id/sessions` | Get event sessions |
| GET | `/api/events/:id/sessions/:sessionId` | Get session details |
| POST | `/api/events` | Create an event |
| PATCH | `/api/events/:id` | Update an event |
| PATCH | `/api/events/:id/sessions/:sessionId` | Update a session |

### Image Uploads

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/uploads/image` | Upload an image |
| DELETE | `/api/uploads/image/:filename` | Delete an uploaded image |
| GET | `/uploads/:filename` | Access an uploaded image |

## Image Upload Instructions

1. Log in and authorize using your JWT access token.
2. Open `POST /api/uploads/image` in Swagger.
3. Select an image file using the `file` field.
4. Execute the request.
5. Copy the returned filename.
6. Use the image URL in the event's `imageUrl` field.

Example image URL:

`http://localhost:3000/uploads/example.png`

## Technologies

- Node.js
- NestJS
- TypeScript
- Passport JWT
- Argon2
- Multer
- class-validator
- Swagger / OpenAPI
- Helmet

## Configuration

Create a `.env` file and configure:

```env
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ORGANIZER_EMAILS=approved@example.com
FRONTEND_URL=http://localhost:5173
PORT=3000
```

Use strong, private secrets in your actual environment. Never commit `.env` to GitHub.

## Running the Project

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run start:dev
```

Build the application:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## API Documentation

After starting the server, access Swagger at:

`http://localhost:3000/api/docs`

## Storage

User and event data are currently stored in memory and reset when the server restarts. Uploaded images are stored in the local `uploads/` directory.

## Developer

**Beimnet Tariku Feyissa**

Computer Science | Backend Development | NestJS