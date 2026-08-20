# BookMyOccasion

Demand-driven event venue marketplace MVP.

## Stack

- Backend: Java 21+, Spring Boot 3, MySQL
- Frontend: Angular 19

## Prerequisites

- Java 21 or 22
- Node.js 18+
- MySQL 8 running locally. On this machine MySQL80 is on **port 3308**.
- Default username: `root`
- Set `DB_PASSWORD` to your MySQL root password (required if root is password-protected)

```bash
set DB_PASSWORD=your-password
set DB_PORT=3308
```

Optional: `OPENAI_API_KEY` for natural-language requirement parsing. Matching always works without it.

## Run backend

```bash
cd backend
mvnw.cmd spring-boot:run
```

API: http://localhost:8080/api/health

## Run frontend

```bash
cd frontend
npm install
npm start
```

App: http://localhost:4200

## Demo users

Switch roles from the header.

- Customer: `customer@bookmyoccasion.com` (Priya Sharma)
- Venue partner: `partner@bookmyoccasion.com` (Arjun Deshpande — Pune venues)
- Admin: `admin@bookmyoccasion.com`

## Demo loop

1. Customer → Find My Venue → submit Pune wedding → top 6 matches
2. Request Quote from top 6
3. Switch to Venue Partner → Leads → Send Quote
4. Switch to Customer → Quotes → Accept Quote
5. Switch to Admin → dashboard GMV and 7% BookMyOccasion commission

## Event requirement and matching APIs

These endpoints require `Authorization: Bearer <jwt>` from `POST /api/auth/login`.

Demo customer: `customer@bookmyoccasion.com` / `Manch@2026`

### POST /api/event-requirements

Creates a customer event requirement. `customerId` is optional: authenticated customers are stored as themselves, and if `customerId` is sent it must match the logged-in customer. Admins may create a requirement for another customer.

`requirements` may be a facility array (Phase 2) or a notes string (existing Find My Venue form). Facility names can also be sent as `facilities`.

Request:

```json
{
  "customerId": 3,
  "eventType": "WEDDING",
  "city": "Pune",
  "eventDate": "2026-12-20",
  "guestCount": 500,
  "minBudget": 500000,
  "maxBudget": 800000,
  "requirements": [
    "Parking",
    "Catering",
    "AC"
  ]
}
```

Response:

```json
{
  "success": true,
  "message": "Event requirement created",
  "data": {
    "id": 12,
    "customerId": 3,
    "customerName": "Priya Sharma",
    "eventType": "WEDDING",
    "city": "Pune",
    "eventDate": "2026-12-20",
    "guestCount": 500,
    "minBudget": 500000,
    "maxBudget": 800000,
    "requirements": null,
    "facilities": ["Parking", "Catering", "AC"],
    "status": "MATCHED",
    "createdAt": "2026-08-21T00:15:00"
  },
  "errors": null
}
```

### GET /api/event-requirements/{id}

Returns a saved requirement.

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "id": 12,
    "customerId": 3,
    "customerName": "Priya Sharma",
    "eventType": "WEDDING",
    "city": "Pune",
    "eventDate": "2026-12-20",
    "guestCount": 500,
    "minBudget": 500000,
    "maxBudget": 800000,
    "requirements": null,
    "facilities": ["Parking", "Catering", "AC"],
    "status": "MATCHED",
    "createdAt": "2026-08-21T00:15:00"
  },
  "errors": null
}
```

### GET /api/event-requirements/{id}/recommendations

Ranks **all** matching venues, then returns one page. Defaults: `page=0`, `size=6`.

`GET /api/event-requirements/{id}/recommendations?page=0&size=6`

If no venues match the city, the API returns HTTP 200 with an empty `content` list — not a 500.

```json
{
  "success": true,
  "message": "Top matching venues",
  "data": {
    "content": [
      {
        "venueId": 10,
        "venueName": "Lotus Courtyard",
        "city": "Pune",
        "area": "Aundh",
        "venueType": "BANQUET_HALL",
        "minCapacity": 200,
        "maxCapacity": 700,
        "minPrice": 320000,
        "maxPrice": 860000,
        "rating": 4.6,
        "reviewCount": 88,
        "primaryImage": "https://images.unsplash.com/...",
        "facilities": ["Parking", "Catering", "AC", "Decoration", "Rooms", "DJ", "Outdoor Space"],
        "matchScore": 99.2,
        "matchingSummary": "Strong match for your budget, guest count and requested facilities."
      }
    ],
    "page": 0,
    "size": 6,
    "totalElements": 24,
    "totalPages": 4,
    "hasNext": true
  },
  "errors": null
}
```

Empty city / no candidates:

```json
{
  "success": true,
  "message": "No matching venues found in this city.",
  "data": {
    "content": [],
    "page": 0,
    "size": 6,
    "totalElements": 0,
    "totalPages": 0,
    "hasNext": false
  },
  "errors": null
}
```

The first page is the “Top Matches for You” batch. `hasNext` tells the client to show **Explore More Venues** and load `page=1`, `page=2`, and so on, appending results until every match has been shown.

Matching weights (100 points): budget 30, location 25, capacity 20, facilities 15, rating 10. `matchScore` is rounded to one decimal place. Different cities are excluded. Venues that cannot accommodate the guest count (more than 20% over max capacity) are also excluded. Budget mismatches are scored, not dropped, so useful options can still appear.
