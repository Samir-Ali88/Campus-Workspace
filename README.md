# Campus Workspace — React SPA, Institutional Authentication & Cloud Notes

**Course:** Software Development I (CSE-2340)  
**Institution:** International Islamic University Chittagong (IIUC), Department of Computer Science and Engineering  
**Assessment:** Mini Project 5 & 6 (MP5 + MP6)  
**Live Application:** [https://campus-workspace-by-samir-gilt.vercel.app/](https://campus-workspace-by-samir-gilt.vercel.app/)  
**GitHub Repository:** [https://github.com/Samir-Ali88/Campus-Workspace](https://github.com/Samir-Ali88/Campus-Workspace)

---

## Overview

**Campus Workspace** is a full-stack React Single Page Application (SPA) designed for university students to manage personal academic notes in a secure, cloud-backed workspace. Access is restricted exclusively to verified institutional `@ac.bd` email addresses (including university subdomains such as `@iiuc.ac.bd` and `@ugrad.iiuc.ac.bd`), enforced across both the React client and Cloud Firestore Security Rules.

---

## Tech Stack

- **Frontend Framework:** React 18, TypeScript, Vite
- **Routing:** React Router v6 (with SPA fallback rewrites for Vercel, Netlify, and Firebase Hosting)
- **Styling & UI Components:** Tailwind CSS, ShadCN/ui (`Button`, `Card`, `Input`, `Textarea`, `Label`, `Alert`, `Badge`, `Dialog`), Lucide Icons
- **Authentication:** Firebase Authentication (Email/Password + Institutional Google Sign-In + Mandatory Email Verification)
- **Database & Security:** Cloud Firestore (`notes` collection scoped by `userId` and institutional domain rules)
- **Hosting:** Vercel

---

## Application Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Landing page introducing Campus Workspace with navigation to Sign In and Register |
| `/login` | Public | Institutional sign-in page with email verification status checks and resend controls |
| `/register` | Public | Institutional student registration with automatic verification email dispatch |
| `/dashboard` | Protected | Authenticated student overview showing account status, note metrics, and recent notes |
| `/notes` | Protected | Full personal notes workspace supporting create, search, edit, and delete operations |
| `*` | Public Fallback | Custom 404 Not-Found page with navigation back to Home or Dashboard |

---

## Key Features

### MP5 — React Single Page Application & Component Architecture
- **True Client-Side Routing:** Seamless navigation across public, protected, and fallback routes without full-page reloads, configured with `vercel.json` so refreshing `/dashboard` or `/notes` never triggers a 404.
- **Modular Reusable Components:** Shared `AppLayout` and `Navbar` (displaying the authenticated student's institutional email and Sign Out action) alongside `PageHeader`, `SummaryCard`, `NoteForm`, `NoteItem`, and `ProtectedRoute`.
- **ShadCN/ui & Responsive Design:** Accessible forms, cards, status alerts, badges, and delete-confirmation dialogs styled for both desktop and mobile viewports with active-route highlighting (`NavLink`).

### MP6 — Institutional Authentication & Cloud Firestore
- **Strict `@ac.bd` Domain Enforcement:** Validates institutional email domains (including subdomains like `c253011@ugrad.iiuc.ac.bd`) during registration, sign-in, Google OAuth, and Firestore database operations.
- **Email Verification Gate:** Blocks unverified accounts from accessing `/dashboard` or `/notes` until the student clicks the verification link sent to their university inbox.
- **Persistent Session Management:** Uses `onAuthStateChanged` to maintain authenticated sessions across browser refreshes without storing passwords or tokens in `localStorage` or Firestore.
- **User-Scoped Cloud Notes:** Persists notes in a single Firestore collection (`notes`) where each authenticated student can only read, create, update, and delete their own records.

---

## Project Structure

```text
campus-workspace-mp5-mp6/
├── public/
│   ├── _redirects
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── auth/ProtectedRoute.tsx
│   │   ├── common/PageHeader.tsx
│   │   ├── common/SummaryCard.tsx
│   │   ├── layout/AppLayout.tsx
│   │   ├── layout/Navbar.tsx
│   │   ├── notes/NoteForm.tsx
│   │   ├── notes/NoteItem.tsx
│   │   └── ui/                  # ShadCN/ui components
│   ├── context/AuthContext.tsx
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── utils.ts
│   │   └── validation.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── NotesPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── services/notesService.ts
│   ├── types/note.ts
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── AI_DEVELOPMENT_LOG.md
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## Firestore Data Schema

Collection: **`notes`**

| Field | Type | Constraints |
| :--- | :--- | :--- |
| `title` | `String` | Required, 1–200 characters |
| `content` | `String` | Required, 1–10,000 characters |
| `userId` | `String` | Required, matches `request.auth.uid` |
| `createdAt` | `Timestamp` | Required, server-generated Firestore Timestamp |

---

## Firestore Security Rules (`firestore.rules`)

```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email is string
        && request.auth.token.email.lower().matches('^[^@ ]+@([a-z0-9-]+\\.)*ac\\.bd$');
    }

    function hasValidNoteSchema(data) {
      return data.keys().hasAll(['title', 'content', 'userId', 'createdAt'])
        && data.keys().hasOnly(['title', 'content', 'userId', 'createdAt'])
        && data.title is string
        && data.title.size() > 0
        && data.title.size() <= 200
        && data.content is string
        && data.content.size() > 0
        && data.content.size() <= 10000
        && data.userId is string
        && data.createdAt is timestamp;
    }

    match /notes/{noteId} {
      allow read: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;

      allow create: if isVerifiedInstitutionalUser()
        && request.resource.data.userId == request.auth.uid
        && hasValidNoteSchema(request.resource.data);

      allow update: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.createdAt == resource.data.createdAt
        && hasValidNoteSchema(request.resource.data);

      allow delete: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Samir-Ali88/Campus-Workspace.git](https://github.com/Samir-Ali88/Campus-Workspace.git)
   cd Campus-Workspace
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and populate your Firebase Web SDK credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```
   *(Never commit `.env` to version control; `.gitignore` keeps `.env` excluded while tracking `.env.example`.)*

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## Firebase & Deployment Configuration

1. **Firebase Authentication:** Enable **Email/Password** (and optionally **Google**) under **Authentication → Sign-in method**.
2. **Authorized Domains:** Add both `localhost` and `campus-workspace-by-samir-gilt.vercel.app` under **Authentication → Settings → Authorized domains**.
3. **Cloud Firestore:** Create the database in **Production mode** and publish `firestore.rules` under **Firestore Database → Rules**.
4. **Vercel Deployment:** Import the GitHub repository with Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`, and add all six `VITE_FIREBASE_*` environment variables in **Project Settings → Environment Variables**.

---

## Documentation & Artifacts

- **Live Deployment:** [https://campus-workspace-by-samir-gilt.vercel.app/](https://campus-workspace-by-samir-gilt.vercel.app/)
- **Source Repository:** [https://github.com/Samir-Ali88/Campus-Workspace](https://github.com/Samir-Ali88/Campus-Workspace)
- **AI Development Log:** [`AI_DEVELOPMENT_LOG.md`](./AI_DEVELOPMENT_LOG.md)
