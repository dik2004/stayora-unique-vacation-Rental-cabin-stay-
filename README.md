# Airbnb Clone - SDE Fullstack Assignment

A fully functional clone of the Airbnb web application, replicating Airbnb's design system, core explore workflows, and reservation systems. This project is built using a modern decoupled architecture: a **Next.js (React 19 + TypeScript + Tailwind CSS v4)** frontend and a **FastAPI (Python 3.14 + SQLAlchemy + SQLite)** backend.

---

## Technical Stack

- **Frontend**: Next.js 16 (TypeScript, App Router, Tailwind CSS v4, Lucide Icons)
- **Backend**: Python FastAPI (REST API endpoints, CORS handling, Pydantic validations)
- **Database**: SQLite (SQLAlchemy ORM for structure and transactions)

---

## Architecture Overview

```mermaid
graph TD
    A[Next.js Frontend] -->|HTTP REST Request with x-user-id Header| B[FastAPI Backend]
    B -->|SQLAlchemy ORM| C[SQLite Database - airbnb.db]
    B -->|Serialize/Validate| A
```

### Simulated Authentication & Role Switching
To maintain clean, readable code and keep the setup fully portable without registration/token issues, authentication is simulated.
1. The backend seeds four user profiles (two Hosts, two Guests).
2. The frontend features a profile switcher dropdown in the upper right. Clicking a profile "logs in" as that user.
3. Requests sent to the backend include a custom header `x-user-id` containing the active user ID. The backend relies on this header to associate bookings, dashboard ownership, reviews, and create listings.
4. Active role mode ("Traveling" vs "Hosting") can be toggled using the menu. Toggling shifts context between booking panels and the Host CRUD dashboard.

---

## Database Schema

The SQLite schema is automatically initialized and verified by SQLAlchemy on backend startup.

### 1. `users` Table
Stores simulated host and guest accounts.
- `id` (INTEGER, Primary Key)
- `name` (TEXT, Not Null)
- `email` (TEXT, Unique, Indexed)
- `role` (TEXT, default 'guest') - Represents user account capabilities ('guest', 'host', or 'both')
- `avatar_url` (TEXT)

### 2. `listings` Table
Stores properties listed by hosts.
- `id` (INTEGER, Primary Key)
- `title` (TEXT, Not Null)
- `description` (TEXT, Not Null)
- `price_per_night` (REAL, Not Null)
- `location` (TEXT, Not Null) - e.g. "Malibu, California"
- `country` (TEXT, Not Null)
- `latitude` / `longitude` (REAL, Nullable)
- `image_urls` (TEXT, Not Null) - Stores JSON-serialized array of image URLs
- `amenities` (TEXT, Not Null) - Stores JSON-serialized array of strings
- `property_type` (TEXT, Not Null) - e.g. "Cabin", "Beachfront", "Treehouse"
- `max_guests` / `bedroom_count` / `bathroom_count` (INTEGER, Not Null)
- `host_id` (INTEGER, Foreign Key referencing `users.id`)
- `rating` (REAL, default 0.0) - Average calculated rating from reviews

### 3. `bookings` Table
Stores guest reservations.
- `id` (INTEGER, Primary Key)
- `listing_id` (INTEGER, Foreign Key referencing `listings.id`)
- `guest_id` (INTEGER, Foreign Key referencing `users.id`)
- `start_date` / `end_date` (TEXT, Not Null) - Stores dates in "YYYY-MM-DD" format
- `total_price` (REAL, Not Null) - Calculated as `price_per_night` * `nights`
- `guest_count` (INTEGER, Not Null)
- `status` (TEXT, default 'confirmed')

### 4. `reviews` Table
Stores stay ratings and comments.
- `id` (INTEGER, Primary Key)
- `listing_id` (INTEGER, Foreign Key referencing `listings.id`)
- `guest_id` (INTEGER, Foreign Key referencing `users.id`)
- `rating` (INTEGER, Not Null) - Score ranging from 1 to 5
- `comment` (TEXT, Not Null)
- `created_at` (TEXT, Not Null) - Timestamp string

---

## Setup & Running Instructions

Ensure you have **Python 3.8+** and **Node.js 18+** installed.

### 1. Backend Setup (FastAPI)

1. Navigate to the project root directory in your terminal.
2. Install the Python dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic email-validator
   ```
3. Seed the database with sample hosts, listings, bookings, and reviews:
   ```bash
   python -m backend.seed
   ```
   *This creates the `airbnb.db` SQLite file and populates it immediately.*
4. Start the FastAPI server:
   ```bash
   python -m uvicorn backend.main:app --reload --port 8000
   ```
   *The server runs at [http://127.0.0.1:8000](http://127.0.0.1:8000). You can inspect the interactive OpenAPI documentation at `/docs`.*

### 2. Frontend Setup (Next.js)

1. Navigate to the `frontend/` directory in a new terminal window:
   ```bash
   cd frontend
   ```
2. Install the Node modules:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to [http://localhost:3000](http://localhost:3000).

---

## Core Workflows Supported

1. **Home / Explore Grid**: Search stays by location, guest counts, and availability dates. Filter by pricing range and specific amenities. Flip through carousel image cards.
2. **Detail Page**: Review photo collages, inspect listing spaces details, and view guest reviews. Use the checkout card to book stays. Unavailable dates are validated in real-time on the client and blocked by the database.
3. **Trips Dashboard**: Displays all reservations booked by the selected guest profile. Includes a built-in star rating & comment form to submit reviews for past stays.
4. **Host Dashboard**: Displays active payouts and reservation logs on hosted properties. Hosts can list new properties, edit prices or details, and delete properties.
