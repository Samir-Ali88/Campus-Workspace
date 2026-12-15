# AI-Assisted Development Log — CSE-2340 (MP5 & MP6)

## 1. Task Understanding
Mini Projects 5 and 6 extend the earlier Secure Login Portal and Notes application into a complete university-facing React Single Page Application (Campus Workspace) for IIUC CSE students. The application must deliver public landing, login, and registration routes alongside protected Dashboard and My Notes routes, use reusable React components with at least three ShadCN/ui components, enforce strict `@ac.bd` institutional email validation with mandatory email verification via Firebase Authentication, persist user-scoped notes inside a single Firestore `notes` collection (`title`, `content`, `userId`, `createdAt`), and reinforce security with Firestore Security Rules and safe environment-variable management.

## 2. AI Assistance Used
- Designed the modular React SPA directory structure, ShadCN/ui setup (`components.json`, Radix UI primitives, Tailwind CSS tokens), and React Router route layout.
- Drafted and aligned the institutional `@ac.bd` subdomain validation regex across both the React client (`src/lib/validation.ts`) and Firestore Security Rules (`firestore.rules`) so exact `@ac.bd` addresses and institutional subdomains (e.g., `student@iiuc.ac.bd`) pass consistently.
- Reviewed Firebase Authentication session persistence (`onAuthStateChanged`, `sendEmailVerification`, `user.reload()`) and Firestore real-time subscription (`onSnapshot`) error handling.

## 3. Implementation Decisions
- **Vite + React 18 + TypeScript + ShadCN/ui:** Chosen for fast SPA bundling, strict prop/state typing across reusable components (`PageHeader`, `SummaryCard`, `NoteForm`, `NoteItem`), and accessible Radix UI dialogs for editing and deleting notes.
- **Dedicated `isEmailVerified` State in `AuthContext`:** Tracked verification state separately from the mutable Firebase `User` reference so calling `user.reload()` reliably triggers a React UI re-render once a student verifies their email.
- **UID-Filtered Query + Client-Side Timestamp Sorting:** Queried `notes` strictly with `where("userId", "==", userId)` and sorted newest-first client-side so Firestore Security Rules validate ownership cleanly without blocking initial setup on a missing composite index.
- **Environment & Session Hygiene:** Kept Firebase config strictly in `VITE_FIREBASE_*` environment variables, supplied `.env.example`, excluded `.env` via `.gitignore`, and never stored passwords or auth tokens in `localStorage` or Firestore.

## 4. Testing Performed
- **SPA Routing & Responsive UI:** Tested `/`, `/login`, `/register`, `/dashboard`, `/notes`, and invalid paths (`*` -> 404), active `NavLink` indicators, mobile drawer navigation, and direct URL refreshes.
- **Authentication & Institutional Verification:** Verified rejecting non-institutional emails (e.g., `@gmail.com`), registering with a valid `@iiuc.ac.bd` email, receiving and clicking the Firebase verification email, blocking unverified sign-ins with resend/refresh options, and granting access once verified.
- **Access Control & Persistence:** Verified page refreshes on `/dashboard` and `/notes` retain an active verified session, clicking Sign Out redirects to `/login`, and revisiting private routes after sign-out redirects back to `/login`.
- **Firestore CRUD & Isolation:** Verified creating, viewing, searching, editing, and deleting notes in the single `notes` collection, confirming exact fields (`title`, `content`, `userId`, `createdAt`) and verifying cross-user reads/writes are denied by `firestore.rules`.

## 5. Error Investigated and Fixed
- **Issue:** Immediately after creating a new note using `serverTimestamp()`, the local optimistic `onSnapshot` event returned `createdAt: null` before the server timestamp resolved, causing `timestamp.toDate()` to throw a runtime `TypeError` during sorting and date formatting.
- **Investigation:** Logged the incoming snapshot document immediately after `addDoc()` and confirmed Firestore emits a local pending snapshot with `createdAt: null` before server confirmation.
- **Fix:** Updated `NoteDocument.createdAt` to `Timestamp | null`, added null-safe timestamp sorting (`a.createdAt ? a.createdAt.toMillis() : Date.now()`) in `src/services/notesService.ts`, and made `formatTimestamp()` in `src/lib/utils.ts` return `"Just now"` while the server timestamp is pending.

## 6. Personal Reflection
Completing MP5 and MP6 together demonstrated why frontend validation and backend security rules must reinforce each other rather than relying on UI checks alone. Implementing consistent `@ac.bd` institutional checks in React and Firestore Security Rules, handling asynchronous Firebase auth hydration cleanly across browser refreshes, and building a cohesive ShadCN/ui component library gave me practical experience delivering a secure, production-ready SPA.
