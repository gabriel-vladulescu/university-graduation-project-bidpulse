# BidPulse

It demonstrates REST communication, RabbitMQ event messaging, Socket.IO updates, JWT authentication, auction lifecycle management, bid validation, and notification storage.

## Architecture

```txt
Frontend
   |
   | HTTP
   v
API Gateway
   |
   | REST
   v
-----------------------------------------
| Auth | Auction | Bid | Notification |
-----------------------------------------
            |
            | Events
            v
         RabbitMQ
            |
            v
     Realtime Service
            |
            | Socket.IO
            v
         Frontend
```

The frontend only calls the API Gateway for HTTP requests. The gateway validates JWT tokens for protected routes and forwards authenticated user context through `x-user-id`, `x-user-email`, and `x-user-role` headers.

Services use REST when they need an immediate answer. For example, the Bid Service calls the Auction Service to check auction status and update the current price. Services use RabbitMQ when they only need to announce that something happened, such as `bid.placed` or `auction.ended`.

## Services

- `api-gateway`: browser-facing REST entry point and JWT validation layer.
- `auth-service`: user registration, login, password hashing, JWT creation, and profile lookup.
- `auction-service`: auction creation, listing, details, start/end lifecycle, current price, winner tracking, and auction events.
- `bid-service`: bid validation, bid history, current price updates through the Auction Service, and `bid.placed` publishing.
- `notification-service`: RabbitMQ consumer that stores user notifications and exposes them through REST.
- `realtime-service`: Socket.IO server that consumes RabbitMQ events and emits room/user updates to connected clients.
- `frontend`: React application for the auction demo flow.

## Databases

Each stateful service owns its own PostgreSQL database:

- `auth-service` -> `postgres-auth` -> `User`
- `auction-service` -> `postgres-auction` -> `Auction` with optional `imageUrl`
- `bid-service` -> `postgres-bid` -> `Bid`
- `notification-service` -> `postgres-notification` -> `Notification`

Prisma schema files live inside each service under `prisma/schema.prisma`.

## RabbitMQ

BidPulse uses one topic exchange:

```txt
bidpulse_events
```

Routing keys:

```txt
auction.created
auction.started
auction.ended
auction.price_updated
bid.placed
```

The Notification Service consumes `bid.placed`, `auction.started`, and `auction.ended` to create persisted notifications. The Realtime Service consumes the same events to emit Socket.IO messages.

RabbitMQ management UI is available at:

```txt
http://localhost:15672
```

Default credentials for the image are `guest` / `guest`.

## WebSockets

Auction detail pages join a Socket.IO room named:

```txt
auction:{auctionId}
```

Events sent to the frontend:

- `new_bid`
- `auction_started`
- `auction_ended`
- `notification`

Outbid and winner notifications are also emitted to user rooms named `user:{userId}` when the socket connects with a valid JWT.

## Main Endpoints

Gateway endpoints:

```txt
POST  /api/auth/register
POST  /api/auth/login
GET   /api/auth/me

POST  /api/auctions
GET   /api/auctions
GET   /api/auctions/:id
PATCH /api/auctions/:id/start
PATCH /api/auctions/:id/end

POST  /api/bids
GET   /api/bids/auction/:auctionId

GET   /api/notifications
PATCH /api/notifications/:id/read
```

Public routes are registration, login, auction listing, auction detail, and bid history. Creating auctions, changing lifecycle state, placing bids, and reading notifications require a JWT.

## Frontend Demo Features

The React frontend is designed to make the microservices flow clear during a thesis presentation:

- Auction creation includes an optional image URL, which is displayed on auction cards and the auction detail page.
- Auction images can also be uploaded from the browser. The API Gateway receives the multipart request, forwards it to the Auction Service, and the Auction Service stores the file under `/uploads`.
- The auction marketplace includes title search, status tabs, min/max price filters, and sorting by newest or highest current price.
- Auction cards show image, status, current price, bid count, owner hint, and winner/leading bidder hint.
- Auction cards and auction details show owner names when available instead of raw user IDs.
- The auction detail page presents a visual hero area, lifecycle controls, current price panel, countdown timer, bid form, live bid feed, and winner panel after the auction ends.
- Auctions can be configured for short demo windows such as 3 minutes or longer windows such as 24 hours. The Auction Service automatically ends expired active auctions and publishes `auction.ended`.
- Realtime events trigger live bid highlights, red outbid toast messages, and notification badge updates.
- Notifications are grouped into unread and read sections, with one-click mark-as-read actions.
- Bid feeds, winner displays, and outbid messages show bidder names when available instead of raw user IDs.
- Outbid notifications include a direct link back to the auction page so the user can place a higher bid.
- The intro page introduces the platform and links directly into the auction demo.
- The project overview page summarizes the service architecture for thesis presentation.
- The profile page shows the signed-in user, account details, bidding activity, active bid count, leading bid count, unread notifications, and logout.

## Image Upload Flow

Uploaded auction images are handled as a simple local-storage demo feature:

```txt
Frontend
   |
   | multipart/form-data
   v
API Gateway
   |
   | forwards image and user headers
   v
Auction Service
   |
   | stores file in /uploads
   v
Returns imageUrl
```

In Docker, uploaded files are persisted in the `auction-uploads` volume. This keeps the feature easy to explain without adding cloud storage or a separate media service.

## Run With Docker Compose

From the `bidpulse` directory:
### Important ! If .env do not exist in all services, please rename .env.example to .env

```bash
docker compose up --build
```

Open the app:

```txt
http://localhost:5173
```

The gateway runs on `http://localhost:3000`, and the realtime service runs on `http://localhost:3005`.

For this demo project, containers run `prisma db push` on startup so the databases are created from the Prisma schemas without requiring checked-in migration folders.

## Demo Flow

1. Register User A.
2. Register User B in another browser or private window.
3. User A logs in.
4. User A creates an auction with title, description, starting price, and optional image URL.
5. User A checks the auction card in the marketplace using filters/search.
6. User A starts the auction.
7. User B opens the auction page.
8. The frontend joins the `auction:{auctionId}` Socket.IO room.
9. User B places a bid.
10. User A sees the price, toast, visual highlight, and live bid feed update without refreshing.
11. Another higher bid is placed.
12. The previous highest bidder receives an outbid notification and navbar badge update.
13. User A ends the auction.
14. All users on the auction page receive `auction_ended`.
15. The winner panel is displayed from the auction `winnerId`.

## Project Notes

This project intentionally avoids payments, email sending, advanced admin panels, and production infrastructure.
