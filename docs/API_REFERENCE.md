# API Reference

This document provides comprehensive documentation for all API endpoints in the Instructor Studio Engine.

## Base URL

All API endpoints are relative to your application's base URL:
- Development: `http://localhost:3000`
- Production: `https://your-domain.com`

## Authentication

Most endpoints require authentication via Supabase Auth. Include the session token in the request headers:

```http
Authorization: Bearer <session_token>
```

## Studio Management

### List Studios

Retrieve a list of studios.

```http
GET /api/studios
```

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `scope` | string | `mine` to get only user's studios, omit for public studios |

#### Response

```json
{
  "data": [
    {
      "id": "uuid",
      "owner_id": "uuid",
      "slug": "flowstate-yoga",
      "title": "FlowState Yoga Studio",
      "subtitle": "Find your flow",
      "theme": {},
      "hero_media": {},
      "published": true,
      "published_version": 3,
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-01T00:00:00Z"
    }
  ]
}
```

### Create Studio

Create a new studio.

```http
POST /api/studios
Content-Type: application/json

{
  "title": "My Yoga Studio",
  "subtitle": "Peace and strength",
  "slug": "my-yoga-studio"
}
```

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Studio title |
| `subtitle` | string | No | Studio subtitle |
| `slug` | string | Yes | URL-friendly identifier |

#### Response

```json
{
  "id": "uuid",
  "owner_id": "uuid",
  "slug": "my-yoga-studio",
  "title": "My Yoga Studio",
  "subtitle": "Peace and strength",
  "theme": {},
  "hero_media": null,
  "published": false,
  "published_version": null,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z"
}
```

### Get Studio by Slug

Retrieve a specific studio with its version history.

```http
GET /api/studios/{slug}
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `slug` | string | Studio slug identifier |

#### Response

```json
{
  "id": "uuid",
  "owner_id": "uuid",
  "slug": "flowstate-yoga",
  "title": "FlowState Yoga Studio",
  "subtitle": "Find your flow",
  "theme": {},
  "hero_media": {},
  "published": true,
  "published_version": 3,
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:00Z",
  "versions": [
    {
      "version": 3,
      "label": "Latest version",
      "description": "Updated hero section",
      "blocks": {},
      "ai_summary": "Added new hero section with call-to-action",
      "created_at": "2025-01-01T00:00:00Z",
      "id": "uuid"
    }
  ]
}
```

### Publish Studio Version

Publish a new version of a studio.

```http
POST /api/studios/{slug}/publish
Content-Type: application/json

{
  "html": "<div>Studio content</div>",
  "css": ".studio { color: blue; }",
  "blocks": {
    "hero": { "type": "hero", "content": "..." }
  }
}
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `slug` | string | Studio slug identifier |

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `html` | string | Yes | HTML content |
| `css` | string | No | CSS styles |
| `blocks` | object | No | Block definitions |

#### Response

```json
{
  "success": true,
  "version": 4,
  "published_at": "2025-01-01T00:00:00Z"
}
```

## AI Builder Commands

### Process AI Command

Process natural language commands for the studio builder.

```http
POST /api/builder/commands
Content-Type: application/json

{
  "studioId": "uuid",
  "prompt": "Add a hero section with a yoga pose image",
  "context": {
    "currentBlocks": {},
    "theme": {}
  }
}
```

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `studioId` | string (UUID) | Yes | Studio identifier |
| `prompt` | string | Yes | Natural language command |
| `context` | object | No | Additional context for AI |

#### Response

```json
{
  "command": "Add a hero section with a yoga pose image",
  "plan": "I will add a hero section with a yoga pose image to the top of the studio layout.",
  "mutations": [
    {
      "type": "add",
      "blockId": "hero-001",
      "block": {
        "type": "hero",
        "content": "<div class='hero'><img src='yoga-pose.jpg' alt='Yoga Pose' /></div>",
        "styles": ".hero { height: 400px; background: linear-gradient(45deg, #f0f0f0, #e0e0e0); }"
      }
    }
  ],
  "raw": "Full AI response text..."
}
```

#### Mutation Types

| Type | Description |
|------|-------------|
| `add` | Add a new block to the studio |
| `update` | Update an existing block |
| `remove` | Remove a block from the studio |
| `reorder` | Change the order of blocks |

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message description"
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| `200` | Success |
| `400` | Bad Request - Invalid input |
| `401` | Unauthorized - Authentication required |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource doesn't exist |
| `500` | Internal Server Error |

### Example Error Response

```json
{
  "error": "Studio not found"
}
```

## Rate Limiting

API endpoints are subject to rate limiting:

- **AI Commands:** 60 requests per minute per user
- **Studio Operations:** 100 requests per minute per user
- **General API:** 1000 requests per hour per user

Rate limit headers are included in responses:

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1640995200
```

## Webhooks

### Studio Published

Triggered when a studio version is published.

```http
POST /webhooks/studio-published
Content-Type: application/json

{
  "event": "studio.published",
  "data": {
    "studio_id": "uuid",
    "version": 4,
    "published_at": "2025-01-01T00:00:00Z"
  }
}
```

### Class Booked

Triggered when a student books a class.

```http
POST /webhooks/class-booked
Content-Type: application/json

{
  "event": "class.booked",
  "data": {
    "class_id": "uuid",
    "student_id": "uuid",
    "booking_id": "uuid",
    "booked_at": "2025-01-01T00:00:00Z"
  }
}
```

## SDK Examples

### JavaScript/TypeScript

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Get studios
const { data: studios } = await supabase
  .from('studios')
  .select('*')
  .eq('published', true)

// Process AI command
const response = await fetch('/api/builder/commands', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${sessionToken}`
  },
  body: JSON.stringify({
    studioId: 'uuid',
    prompt: 'Add a hero section'
  })
})

const result = await response.json()
```

### Python

```python
import requests
import json

# Process AI command
response = requests.post(
    'https://your-domain.com/api/builder/commands',
    headers={
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {session_token}'
    },
    json={
        'studioId': 'uuid',
        'prompt': 'Add a hero section'
    }
)

result = response.json()
```

## Testing

### Postman Collection

Import the provided Postman collection for easy API testing:

[Download Postman Collection](api-collection.json)

### cURL Examples

```bash
# Get studios
curl -X GET "https://your-domain.com/api/studios" \
  -H "Authorization: Bearer your_session_token"

# Process AI command
curl -X POST "https://your-domain.com/api/builder/commands" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_session_token" \
  -d '{
    "studioId": "uuid",
    "prompt": "Add a hero section"
  }'
```

---

For more information, see the [main documentation](README.md) or [project status](PROJECT_STATUS.md).
