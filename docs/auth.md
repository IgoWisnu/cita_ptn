# Authentication API Documentation

The authentication module integrates with **Google Firebase Authentication**. The backend verifies Firebase ID Tokens (JWT) sent by the client, maps users to the local database, and handles session revocation.

---

## Headers & Authentication

All protected endpoints require the Firebase ID Token in the request headers:

```http
Authorization: Bearer <Firebase_ID_Token>
```

### Local Development Mocking
For testing endpoints locally without a Firebase Client emitting tokens, set `NODE_ENV=development` in your `.env` file. You can bypass verification by sending a dummy token (e.g., `Bearer mock`) and attaching the following custom headers:

| Header | Description | Default |
|---|---|---|
| `x-mock-uid` | The Firebase UID to simulate | `mock-student-uid` |
| `x-mock-name` | The user's display name | `Mock Student` |
| `x-mock-email` | The user's email address | `student@mock.com` |
| `x-mock-role` | User role (`student` or `admin`) | `student` |

---

## Endpoints

### 1. Explicit Login & Database Synchronization
Syncs the Firebase Auth profile into the local PostgreSQL database (triggers auto-registration if it's the user's first time signing in).

* **Method & URL**: `POST /api/auth/login`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "id": "vG7y8... (Firebase UID)",
    "username": "John Doe",
    "email": "johndoe@gmail.com",
    "avatar_url": "https://lh3.googleusercontent.com/a/...",
    "role": "student",
    "birthdate": null,
    "city": null,
    "created_at": "2026-07-06T04:36:30.000Z",
    "updated_at": "2026-07-06T04:36:30.000Z"
  }
}
```

---

### 2. Get User Profile Details
Retrieves details of the logged-in user, including their prioritized target universities.

* **Method & URL**: `GET /api/auth/me`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "id": "vG7y8...",
    "username": "John Doe",
    "email": "johndoe@gmail.com",
    "birthdate": "2008-05-15",
    "city": "Bandung",
    "avatar_url": "https://lh3.googleusercontent.com/a/...",
    "role": "student",
    "created_at": "2026-07-06T04:36:30.000Z",
    "updated_at": "2026-07-06T04:45:10.000Z",
    "targets": [
      {
        "id": 1,
        "priorityNumber": 1,
        "university": {
          "id": 1,
          "name": "Universitas Indonesia (UI)",
          "indonesian_rank": 1
        }
      }
    ]
  }
}
```

---

### 3. Update User Profile
Updates optional profile fields of the logged-in student.

* **Method & URL**: `PUT /api/auth/profile`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: (JSON, all fields optional)
  ```json
  {
    "username": "John D.",
    "birthdate": "2008-05-15",
    "city": "Bandung",
    "avatar_url": "https://images.unsplash.com/photo..."
  }
  ```

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "vG7y8...",
    "username": "John D.",
    "email": "johndoe@gmail.com",
    "birthdate": "2008-05-15",
    "city": "Bandung",
    "avatar_url": "https://images.unsplash.com/photo...",
    "role": "student",
    "created_at": "2026-07-06T04:36:30.000Z",
    "updated_at": "2026-07-06T12:50:00.000Z"
  }
}
```

#### Error Response (400 Bad Request)
```json
{
  "success": false,
  "message": "Username cannot be empty"
}
```

---

### 4. Logout & Session Revocation
Revokes all active Firebase refresh tokens for the authenticated user, forcing session invalidation across all devices once the short-lived ID Token expires.

* **Method & URL**: `POST /api/auth/logout`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Logged out successfully. User session invalidated."
}
```
