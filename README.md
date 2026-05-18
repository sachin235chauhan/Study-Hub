# UniPYQ Hub

A centralized cross-platform application for university students to access **Previous Year Question Papers (PYQs)**, collaborate via real-time chat, and study smarter with AI-assisted features.

## Monorepo layout

```
.
├── backend/      Node.js + Express + TypeScript + MongoDB + Socket.IO
├── mobile/       React Native (Expo Router) - Android, iOS, Web
├── admin-web/    Next.js 14 dashboard - Super Admin / University Admin
├── shared/       Cross-package TypeScript types (User, PYQ, Roles, ...)
└── docker-compose.yml   Local MongoDB + MinIO (S3-compatible) + backend
```

## User roles

| Role          | Capabilities                                                                 |
| ------------- | ---------------------------------------------------------------------------- |
| `super_admin` | Approve/reject PYQs, manage universities, manage admins, full analytics      |
| `admin`       | Upload PYQs for their university, moderate chat for that university          |
| `student`     | Browse, download, bookmark, rate PYQs, chat, exam mode, AI assistant         |

## Auth

- Email + password (JWT)
- Google OAuth
- Phone OTP (Firebase Auth)
- Role-based access control middleware

## Quick start (local dev)

```bash
# 1. Spin up Mongo + MinIO + backend
docker compose up -d

# 2. Backend (TypeScript dev server)
cd backend && npm install && npm run dev

# 3. Mobile (Expo - runs Android/iOS/Web)
cd mobile && npm install && npx expo start

# 4. Admin web (Next.js)
cd admin-web && npm install && npm run dev
```

## Feature map → code location

| Feature                         | Where it lives                                  |
| ------------------------------- | ----------------------------------------------- |
| PYQ upload & metadata           | `backend/src/modules/pyqs`                      |
| File preview / download         | `mobile/app/pyq/[id].tsx`                       |
| Super admin approval queue      | `admin-web/app/pyqs/pending`                    |
| Real-time chat                  | `backend/src/realtime`, `mobile/app/chat`       |
| AI study assistant              | `backend/src/modules/ai`                        |
| Notifications                   | `backend/src/modules/notifications`             |
| Exam mode (mock test)           | `mobile/app/exam`                               |
| Analytics dashboard             | `admin-web/app/analytics`                       |
| Recommendation engine           | `backend/src/modules/recommendations`           |

## Scalability notes

- Backend modules are decoupled and can be peeled into microservices.
- File storage is abstracted (`backend/src/config/storage.ts`) - swap MinIO for AWS S3 + CloudFront in prod.
- Socket.IO can be backed by a Redis adapter for horizontal scaling.
- MongoDB indexes defined in each model for filter/search performance.
