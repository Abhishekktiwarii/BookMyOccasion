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
