# Campus Workspace — React SPA, Institutional Authentication & Cloud Notes

**Course:** Software Development I (CSE-2340)  
**Institution:** International Islamic University Chittagong (IIUC), Department of Computer Science and Engineering  
**Assessment:** Mini Project 5 & 6 (MP5 + MP6)  
**GitHub Repository:** https://github.com/Samir-Ali88/Campus-Workspace  
**Live Deployed Application:** https://campus-workspace-by-samir-gilt.vercel.app/

---

## Project Description

**Campus Workspace** extends the earlier Secure Login Portal and Notes application into a complete, campus-facing React Single Page Application (SPA) built for university students. Students register and sign in exclusively with verified institutional `@ac.bd` email addresses (including institutional subdomains such as `student@iiuc.ac.bd` and `c253011@ugrad.iiuc.ac.bd`) to maintain private, cloud-persisted academic notes powered by **Firebase Authentication** and **Cloud Firestore**.

---

## Application Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Landing page introducing Campus Workspace with Sign In and Registration links |
| `/login` | Public | Institutional user sign-in (Email/Password and optional institutional Google Sign-In) |
| `/register` | Public | Institutional user registration with automatic verification email dispatch |
| `/dashboard` | Protected | Personal workspace overview with welcome banner, summary metrics, and recent notes |
| `/notes` | Protected | Personal notes management (create, search, edit, and delete notes) |
| `*` | Public Fallback | Custom 404 Not-Found page with navigation back to Home or Dashboard |

---

## Features

### Part A — MP5: React Single Page Application & UI
- **Modern React SPA Stack:** Built with **Vite**, **React 18**, **TypeScript**, and **Tailwind CSS**.
- **Client-Side Routing:** Powered by **React Router v6** across `/`, `/login`, `/register`, `/dashboard`, `/notes`, and `*` fallback routes, complete with SPA rewrite rules (`vercel.json`, `public/_redirects`, `firebase.json`) so direct URL visits and page refreshes never return 404.
- **Modular Component Design:** Shared `AppLayout` and `Navbar` (displaying the authenticated student's email and Sign Out button) paired with reusable components (`PageHeader`, `SummaryCard`, `NoteForm`, `NoteItem`, and `ProtectedRoute`) using typed props, event callbacks, and React state.
- **ShadCN/ui Integration:** Uses **8 ShadCN/ui components** meaningfully across forms, cards, feedback banners, and confirmation modals (`Button`, `Card`, `Input`, `Textarea`, `Label`, `Alert`, `Badge`, and `Dialog`).
- **Responsive & Accessible Navigation:** Active-route highlighting via `NavLink`, readable typography, consistent spacing, and a responsive mobile drawer alongside desktop navigation.

### Part B — MP6: Firebase Authentication & Cloud Firestore
- **Firebase Web SDK Configuration:** Modular initialization (`firebase/app`, `firebase/auth`, `firebase/firestore`) driven exclusively by `VITE_FIREBASE_*` environment variables.
- **Institutional Domain Validation:** Enforces `@ac.bd` email addresses (including university subdomains such as `@iiuc.ac.bd` and `@ugrad.iiuc.ac.bd`) in both the React UI and Firestore Security Rules.
- **Mandatory Email Verification:** Automatically sends a verification email upon registration and blocks unverified accounts from entering `/dashboard` or `/notes`, providing resend and verification-refresh controls on `/login`.
- **Optional Institutional Google Sign-In:** Applies identical `@ac.bd` domain and verified-email checks before granting workspace access.
- **Persistent Session & Route Protection:** Tracks authentication state via `onAuthStateChanged` so refreshing the browser keeps verified sessions signed in without ever storing passwords or auth tokens in `localStorage` or Firestore. Working **Sign Out** immediately revokes access to protected routes.
- **User-Scoped Cloud Firestore CRUD:** Uses a single Firestore collection named `notes` where each document stores `title`, `content`, `userId`, and `createdAt`, allowing full create, read, search, update, and delete operations strictly scoped to the authenticated user's UID.

---

## Firestore Data Schema

Collection name: **`notes`** (single authorized collection)

| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | `String` | Note title (1–200 characters) |
| `content` | `String` | Note body text (1–10,000 characters) |
| `userId` | `String` | Firebase Authentication UID of the note owner |
| `createdAt` | `Timestamp` | Server-generated Firestore Timestamp (`serverTimestamp()`) |

---

## Installation Steps

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Samir-Ali88/Campus-Workspace.git](https://github.com/Samir-Ali88/Campus-Workspace.git)
   cd Campus-Workspace
