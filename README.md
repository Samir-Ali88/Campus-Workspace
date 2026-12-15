# Campus Workspace — React SPA, Institutional Authentication & Cloud Notes

**Course:** Software Development I (CSE-2340)  
**Institution:** International Islamic University Chittagong (IIUC), Department of Computer Science and Engineering  
**Assessment:** Mini Project 5 & 6 (MP5 + MP6)  
**GitHub Repository:** `<ADD_YOUR_GITHUB_REPO_URL>`  
**Live Deployed URL:** `<ADD_YOUR_LIVE_DEPLOYED_URL>`

## Project Description

Campus Workspace extends the earlier Secure Login Portal and Notes application into a complete university-facing React Single Page Application (SPA). Students register and sign in exclusively with verified institutional `@ac.bd` email addresses (including university subdomains such as `student@iiuc.ac.bd`) to manage private personal notes backed by Firebase Authentication and Cloud Firestore.

## Features

### Part A — MP5 (React SPA & UI)
- Set up with **Vite**, **React 18**, **TypeScript**, and **Tailwind CSS**.
- Client-side routing via **React Router v6**:
  - `/` — Public landing page introducing Campus Workspace with Sign In and Register links
  - `/login` — Institutional user sign-in (Email/Password and optional institutional Google Sign-In)
  - `/register` — Institutional user registration with automatic verification email dispatch
  - `/dashboard` — Protected personal workspace overview with welcome banner, summary cards, and recent notes
  - `/notes` — Protected My Notes management workspace (add, view, search, edit dialog, delete confirmation dialog)
  - `*` — Public 404 Not-Found fallback page
- Shared application layout (`AppLayout`, `Navbar`) and reusable components (`PageHeader`, `SummaryCard`, `NoteForm`, `NoteItem`, `ProtectedRoute`) using typed props, callbacks, and React state.
- **8 ShadCN/ui components** meaningfully used: `Button`, `Card`, `Input`, `Textarea`, `Label`, `Alert`, `Badge`, and `Dialog`.
- Clear navigation feedback with active-page indicators via `NavLink`, plus responsive desktop and mobile drawer layouts.

### Part B — MP6 (Firebase Authentication & Cloud Firestore)
- Configured with the modular **Firebase Web SDK** using Vite environment variables (`VITE_FIREBASE_*`).
- Strict institutional domain validation accepting `@ac.bd` and subdomains (e.g., `student@iiuc.ac.bd`) in both the interface and Firestore Security Rules.
- Mandatory email verification sent during registration; unverified users cannot enter `/dashboard` or `/notes` and receive resend/refresh actions.
- Optional Google Sign-In applying identical `@ac.bd` domain and verified-email checks.
- Persistent authentication state via `onAuthStateChanged` so browser refreshes preserve valid sessions without storing passwords or tokens in `localStorage` or Firestore.
- Working Sign Out action immediately revoking access to private pages.
- Single Firestore collection named `notes` with exact document fields: `title` (String), `content` (String), `userId` (String UID), and `createdAt` (Firestore Timestamp).

## Installation Steps

1. Clone the repository and enter the project folder:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd campus-workspace-mp5-mp6
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (see below), then run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Environment Variables Instructions

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your Firebase Web App credentials in `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. Never commit your real `.env` file to GitHub or include it in the submission ZIP (`.gitignore` already excludes `.env`).

## Firebase Configuration

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web App under **Project Settings -> Your apps** and copy its config keys into `.env`.
3. Under **Authentication -> Sign-in method**:
   - Enable **Email/Password**.
   - *(Optional)* Enable **Google** sign-in.
4. Under **Firestore Database**, create a Firestore database in production mode.
5. Publish the rules from `firestore.rules` under **Firestore Database -> Rules** (or run `firebase deploy --only firestore:rules`).

## Firestore Security Rules

The full ruleset is included in `firestore.rules` and enforces:
- Authentication (`request.auth != null`)
- Verified email (`request.auth.token.email_verified == true`)
- Institutional `@ac.bd` domain regex (`^[^@ ]+@([a-z0-9-]+\.)*ac\.bd$`)
- Document ownership (`resource.data.userId == request.auth.uid` / `request.resource.data.userId == request.auth.uid`)
- Exact 4-field schema (`title`, `content`, `userId`, `createdAt`) and immutability of `userId` and `createdAt` on update
- Default deny-all rule for any other collection

## Deployment Steps

### Vercel (Recommended)
1. Push the repository to GitHub (verify `.env` is excluded).
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all six `VITE_FIREBASE_*` environment variables under **Project Settings -> Environment Variables**.
4. Deploy. `vercel.json` configures SPA rewrites so refreshing `/dashboard` or `/notes` never returns 404.
5. Add your live Vercel domain in Firebase Console -> **Authentication -> Settings -> Authorized domains**.

### Netlify
- Connect the repository, set build command `npm run build`, publish directory `dist`, add the `VITE_FIREBASE_*` environment variables, and deploy (`public/_redirects` handles SPA rewrites).

### Firebase Hosting
```bash
npm run build
firebase login
firebase deploy
```
