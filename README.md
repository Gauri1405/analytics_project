# Website Analytics Project

## Architecture Decision
For asynchronous processing, we are using RabbitMQ, which allows us to queue events and process them in the background. This avoids blocking the client request and allows fast acknowledgment of events.

## Database Schema
The `events` table consists of the following columns:
- `site_id` (TEXT)
- `event_type` (TEXT)
- `path` (TEXT)
- `user_id` (TEXT)
- `timestamp` (TIMESTAMP)

## Setup Instructions
1. Clone this repository and install dependencies.
2. Set up RabbitMQ and PostgreSQL.
3. Run the ingestion service with `node server.js`.
4. Run the processor service with `node processor.js`.
5. Run the reporting service with `node reporting.js`.

## API Usage

- **POST /event**
  - Example:
    ```bash
    curl -X POST http://localhost:3000/event       -H "Content-Type: application/json"       -d '{"site_id": "site-abc-123", "event_type": "page_view", "path": "/pricing", "user_id": "user-xyz-789", "timestamp": "2025-11-12T19:30:01Z"}'
    ```

- **GET /stats**
  - Example:
    ```bash
    curl "http://localhost:3001/stats?site_id=site-abc-123&date=2025-11-12"
    ```
