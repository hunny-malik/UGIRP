# Unified Grievance Intelligence & Resolution Platform (UGIRP)

Hi! I built UGIRP as a modern, AI-powered citizen grievance platform. It is designed for a seamless mobile experience featuring real-time tracking, interactive maps, and an automated intelligent priority system. 

I developed this platform for a hackathon to demonstrate how civic technology can actually scale effectively for a city at **$0 cost** using modern serverless features.

## 🚀 Key Features I Built

1. **Multi-Tier Admin Security (RBAC)**: I implemented a robust Role-Based Access Control system. Department workers (like Water Dept or Public Works) log in to view only their assigned tickets, attach photographic proof of their resolution, and push it up the chain. The Global Administrator then does the final verification to prevent corruption.
2. **Civic Gamification & Karma System**: To incentivize citizens to actually use the platform, I wrote a custom Karma algorithm. Filing complaints and verifying resolutions gives you points. Once a user hits exactly 5,000 points, a massive dynamic banner unlocks offering a Free Metro Pass reward!
3. **Live AI Incident Routing**: I integrated a Hugging Face NLP model (with a secure local mock fallback). When a citizen types "urgent water pipe burst," my system automatically analyzes the text, assigns a Critical Priority flag, and assigns it directly to the Water Department without human intervention.
4. **Immersive Geo-spatial Tracking**: I used Leaflet.js to build dynamic, interactive tracking maps. It auto-detects user location, and allows citizens to drag the map pin for absolute precision. The Admin "Command Center" features a stunning dark-mode master map showing all active incidents globally.
5. **Full Platform Localization (i18n)**: Since I built this for diverse urban demographics, I wrote a custom global context manager that dynamically translates the entire portal between English and Hindi with a single toggle switch.
6. **Automated Email Notifications**: I integrated a simulated email notification system that automatically keeps citizens informed about the status of their filed complaints, providing real-time updates as their issue is processed, assigned, and resolved.

## 🛠️ The Tech Stack I Used
- **Frontend**: React 18, Vite, Tailwind CSS 4, Framer Motion, Leaflet Maps.
- **Backend / Serverless**: Node.js, Express, Vercel `@vercel/node`.
- **Database Architecture**: Designed for Supabase PostgreSQL + PostGIS (for geospatial queries), currently using an optimized `localStorage` context wrapper for immediate offline demonstrations.
- **AI Processing**: Native JS NLP Fallbacks + Web Fetching for Hugging Face Inference (`facebook/bart-large-mnli`).

## 🧠 My Priority Algorithm
To ensure absolute fairness rather than first-come-first-serve, I wrote a deterministic scoring heuristic:
```javascript
const karma = totalFiled * 1500 + totalResolved * 3500;
score = (urgencyKeywords * 6.5) + (locationDensity * 0.3) + (impactWords * 2.5);
```
*I also implemented SLA timers so if a High Priority event stalls out, it is immediately visually flagged.*

## 💻 Local Development
If you want to run my project locally:
1. `cd frontend && npm install && npm run dev`
2. `cd backend && npm install && node api/index.js`

---
*Built with passion to revolutionize municipal issue resolution for my hackathon submission.* ✨
