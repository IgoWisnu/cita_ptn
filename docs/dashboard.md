# Dashboard API Documentation

The dashboard API provides a consolidated overview of the student's profile, chosen target universities, and recent tryout statistics & performance history.

---

## Endpoints

### 1. Retrieve Student Dashboard Data
Fetches user information, university targets, total attempt summary, and details of the last 5 completed subtest sessions with calculated scores.

* **Method & URL**: `GET /api/dashboard`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "vG7y8... (Firebase UID)",
      "username": "John Doe",
      "email": "johndoe@gmail.com",
      "birthdate": "2008-05-15",
      "city": "Bandung",
      "avatar_url": "https://lh3.googleusercontent.com/a/...",
      "role": "student"
    },
    "targets": [
      {
        "id": 1,
        "userId": "vG7y8...",
        "universityId": 1,
        "priorityNumber": 1,
        "created_at": "2026-07-06T04:45:10.000Z",
        "updated_at": "2026-07-06T04:45:10.000Z",
        "university": {
          "id": 1,
          "name": "Universitas Indonesia (UI)",
          "indonesian_rank": 1
        }
      },
      {
        "id": 2,
        "userId": "vG7y8...",
        "universityId": 2,
        "priorityNumber": 2,
        "created_at": "2026-07-06T04:45:10.000Z",
        "updated_at": "2026-07-06T04:45:10.000Z",
        "university": {
          "id": 2,
          "name": "Institut Teknologi Bandung (ITB)",
          "indonesian_rank": 2
        }
      }
    ],
    "summary": {
      "totalSubtestsTaken": 3,
      "totalCompletedSubtests": 2
    },
    "sessionHistory": [
      {
        "sessionId": 5,
        "subtestTitle": "Penalaran Matematika",
        "tryoutTitle": "UTBK-SNBT TKA Nasional 2026",
        "startTime": "2026-07-06T12:00:00.000Z",
        "endTime": "2026-07-06T12:10:00.000Z",
        "totalQuestions": 2,
        "correctAnswers": 2,
        "score": 100
      },
      {
        "sessionId": 4,
        "subtestTitle": "Literasi Bahasa Indonesia",
        "tryoutTitle": "UTBK-SNBT TKA Nasional 2026",
        "startTime": "2026-07-06T11:30:00.000Z",
        "endTime": "2026-07-06T11:45:00.000Z",
        "totalQuestions": 2,
        "correctAnswers": 1,
        "score": 50
      }
    ]
  }
}
```
> [!NOTE]
> - `score` is computed dynamically on the fly based on the ratio of correct answers to the total questions in that subtest, mapped on a scale of `0` to `100`.
> - `sessionHistory` is sorted in descending order (`endTime` DESC) and is capped to the 5 most recent completed attempts.
