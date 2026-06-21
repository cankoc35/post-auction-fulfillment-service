# Post-Auction & Fulfillment Service

This repository hosts the **Post-Auction & Fulfillment Service** as an isolated, deployable microservice. It is Service 4 in the Online Fish Auction System and communicates with other services through Kafka.

## Responsibilities

- Recording sales when a basket is sold
- Managing pickup information
- Checking whether delivery is possible for nearby addresses
- Calculating the amount to be paid to each captain
- Closing the auction (post-auction finalization)

## Directory layout

```text
post-auction-fulfillment-service/
├── package.json
├── package-lock.json
├── Dockerfile
├── .dockerignore
├── .env.example
├── .gitignore
├── README.md
├── src/
│   ├── app.js
│   ├── controllers/fulfillment.controller.js
│   ├── routes/fulfillment.routes.js
│   ├── domain/fulfillment.service.js
│   ├── db/{init,pool,schema.sql}
│   ├── kafka/{config,consumer,producer,schema-registry,topics}.js
│   ├── views/{fulfillment.ejs,index.ejs}
│   ├── public/main.js
│   └── socket.js
├── schema/
│   ├── bid.payment.confirmed.schema.json
│   ├── bid.basket.sale.completed.schema.json
│   ├── fulfillment.pickup.scheduled.schema.json
│   ├── fulfillment.captain.payment.calculated.schema.json
│   └── auction.closed.schema.json
└── test/
    ├── fulfillment.unit.test.js
    └── fulfillment.integration.test.js
```

## Kafka contract

### Consume

- `auction.session.started`
- `bid.basket.sold`
- `bid.basket.unsold`
- `bid.all.baskets.finalized`
- `user.buyer.registered`
- `user.member.registered`
- `catalog.basket.created`
- `catalog.published`

### Publish

- `bid.payment.confirmed`
- `bid.basket.sale.completed`
- `fulfillment.pickup.scheduled`
- `fulfillment.captain.payment.calculated`
- `auction.closed`

Kafka group: `post-auction-service` (configurable via `KAFKA_GROUP_ID`).
Kafka client: `post-auction-service` (configurable via `KAFKA_CLIENT_ID`).

## HTTP API

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Dashboard index |
| GET | `/fulfillment` | Post-Auction dashboard UI |
| GET | `/api/fulfillment/snapshot` | Local projections + sales snapshot |
| GET | `/health` | Liveness check |
| POST | `/fulfillment/sales/:basketId/pickup` | Schedule pickup |
| POST | `/fulfillment/sales/:basketId/delivery/check` | Run delivery availability check |
| POST | `/fulfillment/sales/:basketId/complete` | Mark basket fulfilled |
| POST | `/fulfillment/sessions/:sessionId/captain-payments/calculate` | Calculate captain payouts |
| POST | `/fulfillment/sessions/:sessionId/close` | Close auction session |

## Local setup

```bash
# 1. Start a private Postgres for Post-Auction
docker run --name post-auction-postgres \
  -e POSTGRES_DB=post_auction_service \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5433:5432 \
  -d postgres:16

# (later) just restart
docker start post-auction-postgres

# 2. Install deps
cd post-auction-fulfillment-service
npm install

# 3. Copy env template and fill Kafka + DB credentials
cp .env.example .env
# edit .env: KAFKA_BROKERS, KAFKA_SASL_USERNAME, KAFKA_SASL_PASSWORD, PGPASSWORD

# 4. Initialize schema
npm run db:init

# 5. Run
npm run dev
```

App listens on `PORT` (default `3000`). UI: `http://localhost:<port>/fulfillment`.

## Tests

```bash
cd post-auction-fulfillment-service
npm test
```

Coverage:

- Unit: delivery availability and official event publishing
- Integration: `bid.basket.sold` -> sale recorded -> pickup -> delivery -> complete -> captain payment -> auction close
- Outbox/event_store verification for the official `kafka-queue` topics
- Frontend render + API integration for `/fulfillment`

## Required Kafka topics

The cluster must contain these topics before live publishing succeeds:

```text
bid.payment.confirmed
bid.basket.sale.completed
fulfillment.pickup.scheduled
fulfillment.captain.payment.calculated
auction.closed
```

If topic creation is restricted at the API key level, ask the Kafka admin team to provision them.

## 10-second verification

```bash
docker start post-auction-postgres
cd post-auction-fulfillment-service
npm test
curl -I http://localhost:3000/fulfillment
```

Expected: `npm test` reports all tests passing; `curl` returns `HTTP/1.1 200 OK`.
