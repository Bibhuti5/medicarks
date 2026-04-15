# 💊 MediKart — Online Medical Pharma Store

> A production-grade, compliance-first online pharmacy platform built with **Spring Boot microservices** and a **React TypeScript** frontend.

---

## 📁 Repository Structure

```
medicarks/
├── medikart/
│   ├── prescription-service/          # Spring Boot microservice (Backend)
│   │   ├── src/main/java/com/medikart/prescription/
│   │   │   ├── config/                # Kafka, S3, Security configs
│   │   │   ├── controller/            # REST API endpoints
│   │   │   ├── domain/
│   │   │   │   ├── entity/            # MongoDB documents
│   │   │   │   ├── enums/             # PrescriptionStatus enum
│   │   │   │   └── events/            # Kafka event POJOs
│   │   │   ├── dto/                   # Request / Response DTOs
│   │   │   ├── exception/             # Global error handling
│   │   │   ├── kafka/
│   │   │   │   ├── consumer/          # Kafka listeners
│   │   │   │   └── producer/          # Kafka publishers
│   │   │   ├── repository/            # MongoDB repositories
│   │   │   └── service/               # Business logic
│   │   └── src/main/resources/
│   │       └── application.yml        # Service configuration
│   │
│   └── medikart-ui/                   # React TypeScript Frontend
│       ├── public/
│       └── src/
│           ├── api/                   # Axios API clients
│           ├── components/common/     # Shared UI components
│           ├── context/               # Auth context
│           ├── pages/
│           │   ├── auth/              # Login, Register
│           │   ├── customer/          # Dashboard, Catalog, Prescriptions, Orders
│           │   ├── pharmacist/        # Review Queue, Review Detail
│           │   └── admin/             # Audit Log
│           └── types/                 # TypeScript type definitions
└── README.md
```

---

## 🏗️ Architecture Overview

```
Customer / Pharmacist / Admin
          │
          ▼
   [React UI — Port 3000]
          │ REST (JWT)
          ▼
   [API Gateway — Port 8080]
          │
    ┌─────┼─────────────────────┐
    ▼     ▼                     ▼
[user] [catalog]   [prescription-service — Port 8083]
                        │  MongoDB: prescription_db
                        │  S3: prescription files
                        │
               ┌────────┼────────┐
               ▼        ▼        ▼
           [Kafka]  [Kafka]  [Kafka]
         (uploaded)(approved)(rejected)
               │
     ┌─────────┼─────────┐
     ▼         ▼         ▼
[pharmacist] [audit] [notification]
  -service   -service   -service
```

**Communication:** REST (sync reads) + Kafka (all state changes — event-driven)

---

## 🔬 prescription-service

### Responsibilities
- Prescription upload (S3 + MongoDB)
- Pharmacist review workflow
- Prescription validity enforcement
- Order linkage & consumption tracking

### REST API

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/prescriptions` | `CUSTOMER` | Upload prescription file |
| `GET` | `/api/v1/prescriptions` | `CUSTOMER` | List my prescriptions |
| `GET` | `/api/v1/prescriptions/{id}` | `CUSTOMER / PHARMACIST / ADMIN` | Get prescription detail |
| `GET` | `/api/v1/prescriptions/{id}/download-url` | `CUSTOMER / PHARMACIST` | Pre-signed S3 URL (15 min) |
| `GET` | `/api/v1/prescriptions/{id}/validate` | `SERVICE` | Validate for order linkage |

### Kafka Topics

| Topic | Direction | Trigger |
|-------|-----------|---------|
| `medikart.clinical.prescription.uploaded` | Produces | On successful upload |
| `medikart.clinical.prescription.approved` | Consumes | Pharmacist approves |
| `medikart.clinical.prescription.rejected` | Consumes | Pharmacist rejects |
| `medikart.commerce.order.payment_confirmed` | Consumes | Marks prescription consumed |

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `KAFKA_BOOTSTRAP_SERVERS` | Kafka broker address | `localhost:9092` |
| `S3_PRESCRIPTION_BUCKET` | AWS S3 bucket name | `medikart-prescriptions-dev` |
| `AWS_REGION` | AWS region | `us-east-1` |
| `JWT_ISSUER_URI` | OAuth2 issuer URI | `http://localhost:8080/auth/realms/medikart` |

### Run Locally

```bash
cd medikart/prescription-service
mvn spring-boot:run
# Starts on http://localhost:8083
```

---

## 🖥️ medikart-ui (React Frontend)

### Portals

| Portal | Route | Users |
|--------|-------|-------|
| Customer | `/dashboard`, `/catalog`, `/prescriptions`, `/orders` | Patients |
| Pharmacist | `/pharmacist`, `/pharmacist/review/:id` | Licensed Pharmacists |
| Admin | `/admin`, `/admin/audit` | Compliance Team |

### Key Pages

| Page | Features |
|------|---------|
| **Login** | JWT auth, role-based redirect, demo accounts |
| **Register** | Multi-step form + OTP verification |
| **Dashboard** | Stats cards, recent activity, quick actions |
| **Medicine Catalog** | Search, filter by category, medicine detail modal |
| **Prescriptions** | Status-filtered table, download document |
| **Upload Prescription** | Drag-and-drop, file validation (PDF/JPEG/PNG ≤ 10MB) |
| **Prescription Detail** | Full info, pre-signed doc viewer, approved medicines |
| **Orders** | Order table, status timeline, cancel order |
| **Pharmacist Review** | Document viewer, approve/reject with items builder |
| **Audit Log** | Filterable event table, CSV export, event detail panel |

### Run Locally

```bash
cd medikart/medikart-ui
npm install
npm start
# Opens on http://localhost:3000
```

### Environment

Create a `.env` file in `medikart-ui/`:
```env
REACT_APP_API_BASE=http://localhost:8080/api/v1
```

---

## ✅ QA Compliance Fixes Applied

All 4 blocking issues identified by the QA/Compliance Agent are resolved in the code:

| Fix | Issue | Resolution |
|-----|-------|-----------|
| **F-001** | `consumed` flag never set | `OrderFulfilledConsumer` marks prescription consumed on `order.payment_confirmed` Kafka event |
| **F-002** | Rejection reason not validated | Non-blank check enforced in `applyPharmacistDecision()` before saving |
| **F-003** | Medicine matching not enforced | `/validate` endpoint accepts `medicineIds` param and checks against `approvedItems` |
| **F-004** | Kafka consumer not idempotent | `ProcessedEvent` collection with unique `eventId` index prevents duplicate processing |
| **F-005** | No Dead Letter Topic | `DeadLetterPublishingRecoverer` configured with 3 retries + `.DLT` topics |
| **F-006** | S3/MongoDB atomicity gap | Two-phase save: `UPLOAD_PENDING` → S3 upload → `PENDING` with `UPLOAD_FAILED` on error |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2, Spring Security + OAuth2 |
| Database | MongoDB |
| Messaging | Apache Kafka (AWS MSK) |
| File Storage | AWS S3 (SSE-KMS encrypted) |
| Authentication | JWT / OAuth2 Resource Server |
| Frontend | React 18, TypeScript, React Router v6, Axios |
| Cloud | AWS (ECS, MSK, S3, Secrets Manager, CloudWatch) |
| Architecture | Microservices, Event-Driven |

---

## 🔒 Compliance & Security

- Prescription files stored in S3 with **SSE-KMS encryption** — never in DB
- S3 URLs are **pre-signed with 15-minute expiry**
- All state changes published to Kafka and consumed by **audit-service** (append-only)
- Pharmacist license number recorded on every review decision — **immutable**
- Schedule H / Schedule X medicines **blocked from checkout** without valid prescription
- Audit records **cannot be deleted or modified** (MongoDB write concern: majority)
- JWT roles enforced at controller level per endpoint

---

## 👥 AI Agent Team

This project was designed and implemented by a simulated multi-agent team:

| Agent | Deliverable |
|-------|------------|
| **Product Manager Agent** | Epics, user stories, acceptance criteria, MVP prioritization |
| **System Architect Agent** | Microservice design, Kafka topics, data ownership, AWS decisions |
| **Backend Developer Agent** | `prescription-service` full implementation (Spring Boot) |
| **QA / Compliance Agent** | Test cases, compliance checklist, 6 blocking issues found & fixed |
| **Orchestrator Agent** | End-to-end pipeline coordination |

---

*Built with ❤️ for compliant, safe medicine delivery.*
