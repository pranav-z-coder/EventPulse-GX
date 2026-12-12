# EventPulse — Full Event Management System

A unified, Vercel-ready web platform built for both **Event Participants** and **Organisers / Admins** to solve fragmented registrations, manual spreadsheets, slow check-ins, and unclear updates.

## Key Features

### Participant Side
- **Explore Events:** Search by title, venue, host, or tag; filter by category (`Hackathon`, `Workshop`, `Conference`, `Community`, `Career`) and seat availability (`Open Seats`, `Waitlist Only`).
- **Rich Event Details:** Full schedule/agenda timeline, speakers/mentors, prerequisites, live seat meter, and **one-click `.ics` Add to Calendar** download.
- **Instant Registration & Digital QR Pass:** Automatic capacity check with instant `EP-XXXX-XXXX` Ticket ID and scannable **QR Code Pass**.
- **My Passes & Live Updates:** View active registrations, download calendar invites, cancel seats, and receive real-time organiser announcements.

### Organiser / Admin Side
- **Operations Command Center:** Live KPIs for published events, confirmed seats, venue check-in turnout %, and waitlist queue.
- **Create, Edit & Publish Events:** Full event builder including speakers, agenda slots, capacity, format (`In-Person`, `Hybrid`, `Virtual`), and `Published`/`Draft` toggle.
- **Door Check-In Verifier:** Enter or scan a Ticket ID (or QR JSON payload) to verify and mark attendees as `Checked In`.
- **Smart Auto-Waitlist & Promotion:** Automatically waitlists when an event reaches capacity and **auto-promotes** the next person in queue when a confirmed seat is cancelled.
- **Attendee Roster & CSV Export:** Search/filter registrations by event or status and export clean `.csv` rosters.
- **Live Broadcast Announcements:** Push schedule changes, venue updates, or urgent notices directly to participants.
- **Cross-Tab Live Sync:** Powered by `BroadcastChannel` + `localStorage` so opening Participant View and Organiser View side-by-side updates in real time.

## Tech Stack
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4
- **Icons & QR:** `lucide-react`, `qrcode`
- **Deployment:** Zero-config Vercel deployment

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to GitHub & Vercel

1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: EventPulse Full Event Management System"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new), import your GitHub repository, and click **Deploy** (no environment variables required).
