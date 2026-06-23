# Workshop Job Board

A real-time job assignment board for automotive workshops — built to demonstrate production-ready Angular fullstack patterns: NgRx entity state, WebSocket-driven live updates, optimistic drag-and-drop, and a test suite covering all three layers.

---

## Why this exists

Workshop management software has a core real-time coordination problem: technicians need to see job assignments update instantly across every device on the shop floor, without page refreshes and without losing work if the backend hiccups.

This prototype tackles that directly:

- **Real-time sync** — Socket.io events bridge into NgRx effects so any client's drag-and-drop instantly reflects on every other open tab
- **Optimistic updates** — dragging a card moves it immediately in the UI; the backend confirmation (or rollback) arrives asynchronously without blocking the user
- **Test coverage at three levels** — reducer unit tests, effect tests with `provideMockActions`, and a Playwright e2e that drags a card and asserts the capacity counters change

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend framework | Angular 17 (standalone components) |
| UI components | Angular Material 17 |
| Drag-and-drop | Angular CDK `DragDropModule` |
| State management | NgRx 17 — `@ngrx/store`, `@ngrx/effects`, `@ngrx/entity` |
| Reactive streams | RxJS 7.8 |
| WebSocket client | socket.io-client 4.7 |
| Backend | Node.js 20 + Express 4.18 |
| WebSocket server | Socket.io 4.7 |
| Unit tests | Jest 29 + `provideMockActions` |
| E2E tests | Playwright 1.40 |
| Language | TypeScript 5.3 throughout |

---

## Key concepts demonstrated

### NgRx Entity Adapter
Jobs are stored as `{ ids: string[], entities: Record<string, Job> }` via `createEntityAdapter`. This gives O(1) lookup by id — critical when WebSocket events arrive and need to patch a single job without scanning the full list.

### WebSocket → NgRx effect bridge
```ts
socketJobUpdated$ = createEffect(() =>
  this.socketService.on<Job>('job:updated').pipe(
    map((job) => jobUpdated({ job }))
  )
);
```
`fromEvent(socket, 'job:updated')` produces an Observable; the effect maps each emission to a store action. `mergeMap` is used for the assignment effect (each drag is independent — `switchMap` would cancel in-flight requests).

### Optimistic update + rollback
Three-action sequence: `assignJobOptimistic` → instant UI update → HTTP PATCH → `assignJobSuccess` (confirm) or `assignJobFailure` (rollback). The `previousTechnicianId` captured at drag-time is what makes rollback possible.

### Testing NgRx with `provideMockActions`
`provideMockActions` replaces the real `Actions` stream with a `ReplaySubject` you push into manually. Tests assert on both **type and payload** — asserting type alone would let a correctly-typed but data-corrupt action pass.

---

## How to run locally

You need two terminals.

### 1. Start the backend

```bash
cd backend
npm install
npm run dev
# Listening on http://localhost:3000
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm start
# Open http://localhost:4200
```

The board loads 9 seed jobs across three technicians (Anna, Ben, Clara). Drag any card between columns — the capacity badge updates instantly. Open a second tab at `http://localhost:4200` and drag in one tab to see the other update in real-time via Socket.io.

---

## Running tests

### Unit tests (Jest)

```bash
cd frontend
npm test
```

Covers:
- `job.reducer.spec.ts` — all 5 reducer cases (setAll, upsertOne, optimistic update, success confirm, rollback)
- `job.selectors.spec.ts` — `selectJobsByTechnician` with populated and empty state
- `job.effects.spec.ts` — `assignJob$` success path (asserts payload) and failure path (asserts `previousTechnicianId` preserved)

### E2E tests (Playwright)

Both servers must be running (see above). Then:

```bash
cd frontend
npx playwright test
```

The test drags a job card from Anna's column to Ben's and asserts:
- Ben's capacity badge changes from `3 jobs` → `4 jobs`
- Anna's badge changes from `3 jobs` → `2 jobs`
- Card counts in each column match

> **Note:** Playwright uses system Chrome (`channel: 'chrome'`). The backend must be running on port 3000 before the e2e test starts.

---

## Project structure

```
workshop-board/
├── backend/
│   └── src/
│       ├── index.ts        # Express + Socket.io server
│       ├── jobs.ts         # In-memory store + seed data
│       └── types.ts        # Shared interfaces
└── frontend/
    ├── src/app/
    │   ├── components/
    │   │   ├── board/                    # Root board component
    │   │   └── technician-column/        # Column + CDK drop list
    │   ├── models/job.model.ts
    │   ├── services/socket.service.ts    # fromEvent wrapper
    │   └── store/
    │       ├── job.actions.ts
    │       ├── job.reducer.ts            # EntityAdapter
    │       ├── job.selectors.ts
    │       ├── job.effects.ts
    │       ├── job.reducer.spec.ts
    │       ├── job.selectors.spec.ts
    │       └── job.effects.spec.ts
    └── e2e/
        └── board.spec.ts
```
