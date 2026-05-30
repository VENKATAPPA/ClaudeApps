# API Reference — SmartCity Road Monitoring

Base URL: `https://api.smartcity.gov/api/v1`

Interactive Swagger UI: `https://api.smartcity.gov/swagger`

## Authentication

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

---

## Auth Endpoints

### POST `/auth/login`
```json
Request:  { "email": "user@city.gov", "password": "..." }
Response: { "accessToken": "...", "refreshToken": "...", "expiresIn": 3600, "user": {...} }
```

### POST `/auth/register`
```json
Request:  { "email": "...", "password": "...", "fullName": "...", "phone": "..." }
Response: { "accessToken": "...", "refreshToken": "...", ... }
```

### POST `/auth/refresh`
```json
Request:  { "refreshToken": "..." }
Response: { "accessToken": "...", "refreshToken": "...", ... }
```

### GET `/auth/me` 🔒
Returns authenticated user's profile.

### POST `/auth/device-token` 🔒
Registers a device push token for notifications.
```json
Request: { "deviceToken": "fcm-token-here" }
```

### POST `/auth/logout` 🔒
Invalidates current refresh token.

---

## Issues Endpoints

### GET `/issues`
Paginated list of road issues with optional filters.

Query params:
| Param | Type | Description |
|---|---|---|
| `page` | int | Page number (default: 1) |
| `pageSize` | int | Items per page (default: 20, max: 100) |
| `type` | string | IssueType enum value |
| `severity` | string | IssueSeverity enum value |
| `status` | string | IssueStatus enum value |
| `wardId` | guid | Filter by municipal ward |
| `lat`, `lng`, `radius` | float | Spatial filter (km) |
| `from`, `to` | datetime | Date range filter |

Response: `PagedResult<RoadIssueDto>`

### GET `/issues/{id}`
Single issue by ID.

### GET `/issues/nearby`
Issues within radius. Query: `lat`, `lng`, `radius` (km), `limit` (default: 50).

### GET `/issues/heatmap`
GeoJSON points for map heat layer. Query: `from`, `to`, `type`, `wardId`.

Response:
```json
[{ "lat": 12.971, "lng": 77.594, "weight": 0.85, "type": "Pothole" }]
```

### POST `/issues/ai-submit` 🔒
Submit AI-detected issue from mobile scanner.
```
Content-Type: multipart/form-data

Fields:
  latitude    float (required)
  longitude   float (required)
  detectedClass  string (required)
  confidence  float (required, 0-1)
  severity    string (required)
  photo       file  (image/jpeg or image/png, max 50MB)
  deviceId    string (optional)
```

Response: `RoadIssueDto` (HTTP 201)

### POST `/issues` 🔒
Manually create an issue (citizen report).
```json
{
  "type": "Pothole",
  "severity": "High",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "description": "Large pothole near bus stop",
  "photoUrl": "https://..." 
}
```

### PUT `/issues/{id}/assign` 🔒 (Supervisor, Admin)
```json
{ "department": "Roads Dept", "dueDate": "2024-08-01T00:00:00Z" }
```

### PUT `/issues/{id}/resolve` 🔒 (Supervisor, Admin)
```json
{ "resolutionNote": "Pothole filled on 2024-07-15" }
```

### POST `/issues/{id}/upvote` 🔒
Citizen upvote to escalate priority.

---

## Analytics Endpoints

### GET `/analytics/dashboard`
Returns `DashboardSummaryDto`:
```json
{
  "totalIssues": 12847,
  "resolvedIssues": 9203,
  "pendingIssues": 3644,
  "criticalOpen": 42,
  "todayDetections": 148,
  "environmentalScore": 72.4,
  "topIssueTypes": [...],
  "severityDistribution": [...],
  "weeklyTrend": [...]
}
```

### GET `/analytics/trends`
Monthly/weekly trends. Query: `months` (default: 12), `wardId`.

### GET `/analytics/leaderboard`
Top citizen contributors. Query: `limit` (default: 10).

### GET `/analytics/ward-scores`
Environmental scores per ward.

### POST `/analytics/recalculate` 🔒 (Admin)
Triggers background recalculation of all ward environmental scores.

### GET `/analytics/export/excel` 🔒 (Admin, Supervisor)
Downloads `.xlsx` report with issue data.

### GET `/analytics/export/pdf` 🔒 (Admin, Supervisor)
Downloads PDF executive summary report.

---

## WebSocket (SignalR)

Hub URL: `https://api.smartcity.gov/hubs/monitoring`

Authentication: Pass JWT as query param `?access_token=<jwt>`

### Client methods to call:
| Method | Params | Description |
|---|---|---|
| `JoinWardGroup` | `wardId: string` | Subscribe to ward-specific events |
| `LeaveWardGroup` | `wardId: string` | Unsubscribe from ward events |

### Server events received:
| Event | Payload | Description |
|---|---|---|
| `IssueCreated` | `RoadIssueDto` | New issue detected |
| `IssueUpdated` | `RoadIssueDto` | Issue status/assignment changed |
| `CriticalAlert` | `{type, location, severity}` | High/Critical severity detected |
| `DashboardUpdated` | `DashboardSummaryDto` | Dashboard KPIs refreshed |

---

## AI Detection Endpoints

Base URL: `https://api.smartcity.gov/api/ai` (proxied from Python service)

### POST `/api/ai/detect`
```
Content-Type: multipart/form-data
Field: file (image)
```
Response:
```json
{
  "detections": [
    {
      "class": "Pothole",
      "confidence": 0.94,
      "severity": "High",
      "bbox": [120, 45, 280, 180]
    }
  ],
  "processingTimeMs": 87
}
```

### POST `/api/ai/detect/batch`
Up to 10 frames. Field: `files[]` (multiple images).

### GET `/api/ai/classes`
Returns all 14 detectable issue classes with descriptions.

---

## Error Response Format

All errors return:
```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "Bad Request",
  "status": 400,
  "detail": "Latitude must be between -90 and 90",
  "traceId": "00-abc123-def456-00"
}
```

| HTTP Status | Meaning |
|---|---|
| 400 | Validation error |
| 401 | Missing or invalid JWT |
| 403 | Insufficient role |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate detection) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
