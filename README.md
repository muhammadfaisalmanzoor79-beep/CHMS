# Clinical & Healthcare Management System (CHMS)

A production‑style, multi‑tenant **Clinical & Healthcare Management System** built with:

- **ASP.NET Core Web API** (Clean Architecture)
- **React + TypeScript + Vite**
- **Material UI (MUI)** for modern UI
- **SQL Server + EF Core** for persistence
- **JWT Authentication** + role‑based authorization

This project is designed as a portfolio‑grade SaaS application that mirrors real clinic workflows and enterprise architecture.

---

## Table of Contents

- [Features](#features)
- [Roles & Permissions](#roles--permissions)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Backend Setup](#backend-setup)
- [Database & Seeding](#database--seeding)
- [Frontend Setup](#frontend-setup)
- [Running the System](#running-the-system)
- [API Documentation](#api-documentation)
- [Folder Structure](#folder-structure)
- [Screens & Flows](#screens--flows)
- [Future Improvements](#future-improvements)

---

## Features

### Multi‑Tenant (Multi‑Clinic) SaaS

- Single platform serving multiple independent clinics.
- Each clinic has its own:
  - Users (staff)
  - Patients
  - Appointments & Visits
  - Billing & Documents
- **Tenant isolation** enforced via `ClinicId` on all clinic data and `clinicId` claim in JWT.

### Core Modules

- **Authentication & Authorization**
  - JWT‑based auth
  - Role‑based access control
  - Claims include `userId`, `userName`, `clinicId`, `roles`

- **Clinic Management (SuperAdmin)**
  - Create / update / soft‑delete clinics
  - Track subscription plan & status
  - Global, platform‑level view

- **Clinic User Management (ClinicAdmin)**
  - Manage clinic staff:
    - ClinicAdmin / Doctor / Receptionist / Billing
  - Assign roles
  - Activate/deactivate users

- **Patients**
  - Register patients with MRN, demographics, contacts
  - Insurance details
  - Per‑clinic patient list and details

- **Appointments**
  - Date & doctor filters
  - Appointment lifecycle:
    - Scheduled → Checked‑In → In‑Progress → Completed / Cancelled / No‑Show
  - Receptionist & ClinicAdmin can:
    - Create appointments
    - Change status (check‑in, cancel)
  - Doctors see only their schedule

- **Visits / Encounters**
  - Clinical notes (SOAP):
    - Chief complaint
    - HPI, past history, meds, allergies
    - Physical exam, Assessment, Plan
  - Vitals:
    - Height, Weight, Temperature, Pulse, Respiratory rate, BP, SpO2
  - Visit signing (lock after sign) by Doctor

- **Diagnoses & Procedures**
  - Diagnosis Catalog (ICD‑like)
  - Procedure Catalog
  - Attach multiple diagnoses & procedures per visit
  - Mark primary diagnosis

- **Prescriptions**
  - Medicine catalog (global or clinic‑specific)
  - Per‑visit prescriptions
  - Items: medicine, dosage, frequency, duration, instructions

- **Billing & Payments**
  - Clinic Services (billable items)
  - Invoices:
    - Items, tax, discount, totals
    - Status: Draft / Unpaid / PartiallyPaid / Paid / Cancelled
  - Payments:
    - Multiple payments per invoice
    - Methods: Cash, Card, BankTransfer, etc.
  - Basic financial summary (revenue, outstanding amounts)

- **Documents**
  - Per‑patient document management:
    - Lab reports, X‑rays, prescriptions, invoices, etc.
  - File upload (multipart/form‑data)
  - Download & soft delete

- **Dashboards & Reports**
  - **Clinic Dashboard**:
    - Total patients
    - Today’s appointments & completed visits
    - This month’s revenue
    - New patients this month
  - **Platform Dashboard (SuperAdmin)**:
    - Placeholder for global stats (e.g. total clinics)

---

## Roles & Permissions

- **SuperAdmin (Platform Owner)**
  - Manage clinics
  - View global/platform dashboard

- **ClinicAdmin**
  - Manage clinic profile
  - Manage clinic users & roles
  - Manage clinic services
  - Manage patients
  - Manage appointments
  - View visits (read‑only)
  - Manage billing & payments
  - View clinic dashboard

- **Doctor**
  - View their appointments
  - Manage visits / encounters
  - Record notes, vitals
  - Add diagnoses & procedures
  - Manage prescriptions
  - View patients

- **Receptionist**
  - Register patients
  - Book & manage appointments
  - Check‑in/check‑out patients

- **Billing**
  - View invoices
  - Record payments
  - View financial summaries

Role checks are enforced in the API via `[Authorize(Roles = "...")]`, and in the UI via `roles` in the JWT and React `AuthContext`.

---

## Tech Stack

### Backend

- **.NET 8** (ASP.NET Core Web API)
- **Entity Framework Core** (SQL Server)
- **Clean Architecture**:
  - `CHMS.Api` – presentation (controllers, DI, middleware)
  - `CHMS.Infrastructure` – EF Core, repositories, auth
  - `CHMS.Infrastructure.Entities` – domain entities
- **Authentication**:
  - JWT (HS256)
  - Claims: `userId`, `userName`, `clinicId`, `role` (multiple)
- **Swagger / Swashbuckle** for API docs

### Frontend

- **React 18 + TypeScript**
- **Vite** for fast dev/build
- **Material UI (MUI)** for UI components and theming
- **React Router v6** for routing
- **React Query (@tanstack/react-query)** for async data loading & cache
- **Axios** for HTTP client
- **Notistack** for global snackbars (toasts)

### Database

- **SQL Server**
- Normalized schema with foreign keys
- Per‑clinic isolation via `ClinicId` on all clinic data tables
- Soft delete via `IsDeleted` on sensitive entities
- Audit fields: `CreatedByUserId`, `CreatedDate`, `UpdatedByUserId`, `UpdatedDate`

---

## Architecture

High‑level:

```text
[ React + TS + MUI ]  --->  [ ASP.NET Core Web API ]  --->  [ SQL Server ]
     (Vite SPA)                   (Clean Architecture)         (EF Core)

                      JWT (userId, clinicId, roles)
