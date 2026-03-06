# Sidecar Pattern Multi‑Service Application in Docker

## Overview

- This project demonstrates the **Sidecar Pattern** using Docker Compose.
- Three independent microservices (user, product, and order) run alongside
- dedicated **logging sidecars** and **metrics sidecars**.
- The architecture separates **observability concerns (logging & metrics)** from application logic.

This approach mirrors real cloud‑native architectures used in platforms such as Kubernetes.
-----------------------------------------------------------------------------

# Architecture

Each service has: 
- 1 Application container 
- 1 Logging sidecar 
- 1 Metrics sidecar

Central component: - Log Aggregator (receives logs from all services)

    user-service
     ├─ logging-sidecar
     └─ metrics-sidecar

    product-service
     ├─ logging-sidecar
     └─ metrics-sidecar

    order-service
     ├─ logging-sidecar
     └─ metrics-sidecar

    All logging sidecars → log-aggregator

------------------------------------------------------------------------

# Services

## Application Services
-   user-service
-   product-service
-   order-service

Each service: 
- writes logs to `/var/log/app/app.log` 
- exposes `/health` 
- exposes `/metrics`

Applications **do not know anything about logging or metrics infrastructure**.

------------------------------------------------------------------------

## Logging Sidecar

Responsibilities: 
- Tail the log file 
- Parse JSON logs 
- Enrich with metadata: 
- `service_name` 
- `environment` 
- Send logs to the **log-aggregator**

------------------------------------------------------------------------

## Metrics Sidecar

Responsibilities: 
- Scrape `/metrics` from the application service 
Enrich metrics with labels: 
- `service_name` - `environment` 
- Re‑expose metrics on its own `/metrics` endpoint

------------------------------------------------------------------------

## Log Aggregator

Endpoints:

### POST /logs

Receives logs from sidecars.

Returns:

    202 Accepted

### GET /logs

Returns the **last 10 received logs**.

------------------------------------------------------------------------

# Project Structure

    sidecar-multi-service
    │
    ├── docker-compose.yml
    ├── .env.example
    ├── README.md
    │
    ├── user-service
    ├── product-service
    ├── order-service
    │
    ├── logging-sidecar
    ├── metrics-sidecar
    │
    └── log-aggregator

Each service contains:

    src/
      index.ts
    Dockerfile
    package.json
    tsconfig.json

------------------------------------------------------------------------

# Environment Variables

See `.env.example`

Example:

    USER_SERVICE_PORT=3001
    PRODUCT_SERVICE_PORT=3002
    ORDER_SERVICE_PORT=3003

    LOG_AGGREGATOR_URL=http://localhost:8080/logs

    ENVIRONMENT=development

------------------------------------------------------------------------

# Running the Application

From the project root:
    docker-compose up --build

Verify containers:
    docker ps

------------------------------------------------------------------------

# Testing the System

## Health Endpoints

    http://localhost:3001/health
    http://localhost:3002/health
    http://localhost:3003/health

Expected response:

    OK

------------------------------------------------------------------------

## Generate Logs

    http://localhost:3001/test
    http://localhost:3002/test
    http://localhost:3003/test

------------------------------------------------------------------------

## Verify Logs in Aggregator

    http://localhost:8080/logs

Example output:

``` json
{
  "level": "info",
  "message": "User test endpoint called",
  "timestamp": "...",
  "service_name": "user-service",
  "environment": "development"
}
```

------------------------------------------------------------------------

## Metrics from Applications

    http://localhost:3001/metrics
    http://localhost:3002/metrics
    http://localhost:3003/metrics

Example:

    # HELP http_requests_total Total number of HTTP requests
    # TYPE http_requests_total counter http_requests_total 10

------------------------------------------------------------------------

## Metrics from Sidecars (Enriched)

    http://localhost:9101/metrics
    http://localhost:9102/metrics
    http://localhost:9103/metrics

Example:
    http_requests_total{service_name="user-service",environment="development"} 10

---------------------------------------------------------------------------------

# Sidecar Pattern Benefits

This architecture demonstrates:

• Separation of concerns
• Independent observability infrastructure
• Language‑agnostic monitoring
• Improved maintainability
• Cloud‑native architecture practices

------------------------------------------------------------------------
## 📹 Video Demonstration

You can watch the project demonstration here:

🎥 **Sidecar Pattern Demo Video**  
[Watch the demo](https://www.youtube.com/watch?v=jYzh8O7Zij0)

This video demonstrates:

- Running the application using Docker Compose
- Generating logs from services
- Viewing logs in the log aggregator
- Scraping enriched metrics from metrics sidecars
- Overall sidecar architecture workflow
-----------------------------------------------------------------------------------

# Requirements Compliance

✔ docker-compose orchestrates all services
✔ healthchecks configured
✔ logs written to `/var/log/app/app.log`
✔ structured JSON logs
✔ shared volumes between app and logging sidecar
✔ log aggregator with POST /logs and GET /logs
✔ metrics endpoint exposed by applications
✔ metrics enriched by sidecars
✔ application code independent from observability tools
✔ `.env.example` provided

This implementation satisfies **all core project requirements**.

------------------------------------------------------------------------
