# Tryout API Documentation

The tryout API handles exam listings, timer sessions, active test-taking, question delivery, and post-exam reviews.

---

## Endpoints

### 1. List Available Tryouts
Retrieves active tryouts alongside their constituent subtests.

* **Method & URL**: `GET /api/tryouts`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "UTBK-SNBT TKA Nasional 2026",
      "startDate": "2026-07-06T12:00:00.000Z",
      "endDate": "2026-08-06T12:00:00.000Z",
      "isActive": true,
      "created_at": "2026-07-06T04:36:30.000Z",
      "updated_at": "2026-07-06T04:36:30.000Z",
      "subtests": [
        {
          "id": 1,
          "title": "Penalaran Matematika",
          "durationMinutes": 10,
          "orderIndex": 1
        },
        {
          "id": 2,
          "title": "Literasi Bahasa Indonesia",
          "durationMinutes": 15,
          "orderIndex": 2
        }
      ]
    }
  ]
}
```

---

### 2. Start a Subtest Session
Starts the timer for a subtest. 

> [!IMPORTANT]
> **Sequential Enforcement**: The backend enforces strict UTBK ordering. A user cannot start a subtest unless all preceding subtests (with lower `orderIndex`) in the tryout are either explicitly completed or their timer has expired.

* **Method & URL**: `POST /api/tryouts/subtests/:subtestId/start`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (201 Created)
```json
{
  "success": true,
  "message": "Subtest session started successfully",
  "data": {
    "id": 5,
    "userId": "vG7y8...",
    "subtestId": 1,
    "startTime": "2026-07-06T12:00:00.000Z",
    "endTime": "2026-07-06T12:10:00.000Z",
    "status": "in_progress",
    "updated_at": "2026-07-06T12:00:00.000Z",
    "created_at": "2026-07-06T12:00:00.000Z"
  }
}
```

#### Error Response (400 Bad Request - Order Violation)
```json
{
  "success": false,
  "message": "You must complete the previous subtest \"Penalaran Matematika\" before starting this one."
}
```

---

### 3. Get Subtest Questions (Active Session)
Retrieves the questions, passages, and rules for a subtest.

> [!WARNING]
> **Anti-Leak Security**: The `correctAnswer` and explanation fields are completely stripped from the response payload during active exam sessions.

* **Method & URL**: `GET /api/tryouts/subtests/:subtestId/questions`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "session": {
      "id": 5,
      "endTime": "2026-07-06T12:10:00.000Z",
      "status": "in_progress"
    },
    "questions": [
      {
        "id": 1,
        "subtestId": 1,
        "passageId": null,
        "ruleId": 1,
        "type": "pilihan_ganda",
        "content": "Jika x + 3 = 7 dan 2y - 1 = 9, berapakah nilai dari x * y?",
        "mediaUrl": null,
        "optionA": "12",
        "optionB": "16",
        "optionC": "20",
        "optionD": "24",
        "optionE": "30",
        "passage": null,
        "rule": {
          "id": 1,
          "name": "Pilihan Ganda Biasa",
          "instruction": "Pilihlah salah satu jawaban yang paling tepat dari pilihan A, B, C, D, atau E."
        }
      },
      {
        "id": 2,
        "subtestId": 1,
        "passageId": null,
        "ruleId": 2,
        "type": "isian_singkat",
        "content": "Sebuah lingkaran memiliki jari-jari 7 cm. Berapakah luas lingkaran tersebut dalam cm persegi? (Gunakan pi = 22/7)",
        "mediaUrl": null,
        "optionA": null,
        "optionB": null,
        "optionC": null,
        "optionD": null,
        "optionE": null,
        "passage": null,
        "rule": {
          "id": 2,
          "name": "Isian Singkat",
          "instruction": "Jawablah dengan mengisi nilai numerik akhir saja (tanpa satuan)."
        }
      }
    ],
    "userAnswers": [
      {
        "id": 12,
        "userId": "vG7y8...",
        "sessionId": 5,
        "questionId": 1,
        "answer": "C",
        "isDoubtful": false
      }
    ]
  }
}
```

---

### 4. Submit / Update Answer
Saves or updates the selected choice and doubt flag for a single question.

* **Method & URL**: `POST /api/tryouts/sessions/:sessionId/answers`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**:
  ```json
  {
    "questionId": 1,
    "answer": "C",
    "isDoubtful": false
  }
  ```

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Answer saved successfully",
  "data": {
    "id": 12,
    "userId": "vG7y8...",
    "sessionId": 5,
    "questionId": 1,
    "answer": "C",
    "isDoubtful": false,
    "created_at": "2026-07-06T12:01:30.000Z",
    "updated_at": "2026-07-06T12:01:30.000Z"
  }
}
```

---

### 5. Explicit Submit Subtest
Submits the active subtest early and returns the final score summary.

* **Method & URL**: `POST /api/tryouts/sessions/:sessionId/submit`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Subtest session completed successfully",
  "data": {
    "session": {
      "id": 5,
      "userId": "vG7y8...",
      "subtestId": 1,
      "startTime": "2026-07-06T12:00:00.000Z",
      "endTime": "2026-07-06T12:05:00.000Z",
      "status": "completed"
    },
    "scoreSummary": {
      "totalQuestions": 2,
      "correct": 2,
      "wrong": 0,
      "unanswered": 0,
      "rawScore": 2
    }
  }
}
```

---

### 6. Get Completed Session Review
Retrieves full answers, correct keys, and explanations for a completed subtest attempt.

> [!CAUTION]
> **Access Restriction**: This endpoint will return `403 Forbidden` if the subtest session is still active and in progress.

* **Method & URL**: `GET /api/tryouts/sessions/:sessionId/review`
* **Authentication**: Required (Bearer ID Token)
* **Request Body**: None

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "session": {
      "id": 5,
      "userId": "vG7y8...",
      "subtestId": 1,
      "startTime": "2026-07-06T12:00:00.000Z",
      "endTime": "2026-07-06T12:05:00.000Z",
      "status": "completed"
    },
    "questions": [
      {
        "id": 1,
        "subtestId": 1,
        "passageId": null,
        "ruleId": 1,
        "content": "Jika x + 3 = 7 dan 2y - 1 = 9, berapakah nilai dari x * y?",
        "mediaUrl": null,
        "optionA": "12",
        "optionB": "16",
        "optionC": "20",
        "optionD": "24",
        "optionE": "30",
        "correctAnswer": "C",
        "passage": null,
        "rule": {
          "id": 1,
          "name": "Pilihan Ganda Biasa",
          "instruction": "Pilihlah salah satu jawaban yang paling tepat dari pilihan A, B, C, D, atau E."
        }
      }
    ],
    "userAnswers": [
      {
        "id": 12,
        "userId": "vG7y8...",
        "sessionId": 5,
        "questionId": 1,
        "answer": "C",
        "isDoubtful": false
      }
    ]
  }
}
```
