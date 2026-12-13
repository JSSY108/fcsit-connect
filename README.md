# FCSIT Connect — Student Profile, Event Discovery & Grab Rakan Prototype

**Course:** WIA2006 Systems Analysis and Design (OCC 2)  
**Team:** A Good Company — Faculty of Computer Science & Information Technology (FCSIT), Universiti Malaya  
**Lead Programmer:** Jonathan Sia Shao Yang  
**Live Website:** [https://fcsit-connect.vercel.app](https://fcsit-connect.vercel.app)  
**GitHub Repository:** [https://github.com/JSSY108/fcsit-connect](https://github.com/JSSY108/fcsit-connect)  
**Figma UI/UX Prototype:** [SAD-ASSIGNMENT (by Yew Lienn)](https://www.figma.com/design/7nPK19rxMo1J2aVzIuuWZu/SAD-ASSIGNMENT?node-id=0-1)

---

## Overview

**FCSIT Connect** is a responsive interactive frontend prototype built with **React 19, TypeScript, Vite, and Tailwind CSS v4**, faithfully translating Yew Lienn's Figma prototype into a live, stateful web application covering **Processes 1.0–5.0** of our Functional Decomposition Diagram (FDD).

### Client-Side Mock State Architecture (No Live Backend Required)
All data is stored in `src/data/mockData.ts` and persisted automatically via browser `localStorage` (`fcsit_connect_state_v1`) so every live demo action (creating posts, accepting applicants, submitting/approving events, toggling availability, reporting content) stays active across page reloads. Click **Reset** in the top demo toolbar at any time to restore the initial seed dataset.

### ERD Entity Alignment (D1 – D6)
Mock data fields match Soo Kang Shi's ERD schema:
- **D1 (`UserProfile`)**: `user_id`, `matric_no`, `siswa_email`, `degree_major`, `academic_year`, `skill_tags`, `availability_status`, `privacy_settings`, `account_status`
- **D2 (`EventItem`)**: `event_id`, `organiser_id`, `event_scope`, `category`, `approval_status`, `views_count`, `bookmarks_count`, `reminders_count`, `reg_clicks_count`
- **D3 (`GrabRakanPost`)**: `post_id`, `author_id`, `category`, `course_code`, `event_id`, `required_skills`, `team_quota`, `filled_slots`, `post_status`
- **D4 (`ApplicationItem`)**: `application_id`, `post_id`, `applicant_id`, `type`, `intro_note`, `application_status`
- **D5 (`NotificationItem`)**: `notification_id`, `user_id`, `category`, `title`, `message`, `is_read`
- **D6 (`AbuseReport`)**: `report_id`, `reporter_id`, `target_type`, `target_id`, `reason`, `report_status`

---

## Live Presentation Demo Guide (15-Minute Walkthrough)

Use the **Demo Switcher** strip at the very top of the page to jump smoothly between roles:

1. **Student Authentication Gate (Process 1.0)** — Click **Login Gate** in the top bar. Try entering a non-UM email (e.g., `test@gmail.com`) to trigger the `@siswa.um.edu.my` regex validation error, then submit `2304812@siswa.um.edu.my` and enter any 6 digits (e.g., `123456`) in the simulated OTP modal.
2. **Profile, Availability & Directory (Process 1.0)** — Open **Profile** (`Aiman Hakim`) to toggle **Open / Busy** status, edit skills/projects, or open **Privacy Control**. Switch to **Directory** to filter Students and Lecturers by skill, major, and live availability.
3. **Event Discovery & Cross-Link (Process 2.0)** — Open **Events**, filter by scope/category/date, bookmark an event, set a **24h/48h reminder**, open **UMHackathon 2026**, and click **Find Teammates for This Event** to jump to a pre-filled Grab Rakan form.
4. **Grab Rakan & Auto-Close Logic (Process 3.0)** — Select Aiman's post (`WIA2006 SAD Frontend & Prototype Squad`, 4/5 filled) and click **Accept** on a pending applicant. Watch the open slot decrement and the badge automatically flip to **Filled / Closed**, triggering a live bell notification.
5. **Club Organiser Portal (Process 2.0)** — Switch to **Club Organiser (`PEKOM UM`)** in the top bar. View event analytics, edit the club profile, and click **+ Create event post** to submit a new event (starts in `Pending` status).
6. **System Admin Console (Process 5.0)** — Switch to **System Admin**. Approve the pending **Data Science Student Society** verification, approve the pending **PEKOM** event (making it immediately visible on the Student Event Hub), and resolve reports in **Moderation**.

---

## Local Development & Deployment

```bash
npm install
npm run dev
```

Build for production (ready for **Vercel** or **GitHub Pages**):

```bash
npm run build
```
