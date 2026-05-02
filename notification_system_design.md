# Campus Notification System - Technical Design

This document outlines the architectural decisions and implementation details for the Campus Notification System, focusing on the priority ranking logic and frontend infrastructure.

## Stage 1: Priority Inbox Logic

### 1.1 Scoring Formula
The core of the priority inbox is a deterministic scoring algorithm that balances notification type importance with recency.

**Formula**: `priorityScore = (typePriority * 10,000,000,000) + unixTimestamp`

- **Type Priority Weights**: 
  - `Placement`: 3 (Highest)
  - `Result`: 2
  - `Event`: 1 (Lowest)
- **Unix Timestamp**: Represents the milliseconds since epoch of the `Timestamp` field.

By multiplying the type priority by a sufficiently large constant (10 billion), we ensure that any `Placement` notification will always outrank any `Result` notification, regardless of when they were posted. Within the same type category, the `unixTimestamp` acts as the tie-breaker, ensuring newer notifications appear first.

### 1.2 Processing Pipeline
The prioritization workflow follows a stateless functional pipeline:
1. **Fetch**: Notifications are retrieved from the centralized evaluation service API.
2. **Score**: Each notification is mapped through the `calculateScore` function.
3. **Sort**: The collection is sorted in descending order based on the computed `priorityScore`.
4. **Slice**: The top 10 (or user-defined N) items are extracted for display.

### 1.3 Design Rationale (Zero Persistence)
No local database or hardcoded lists are used for the ranking. All logic is computed in-memory at runtime. This approach was chosen to:
- Ensure the inbox is always perfectly synchronized with the live API state.
- Reduce architectural complexity and state-sync bugs.
- Provide a "stateless" ranking that can be easily tested and audited.

---

## Stage 2: Frontend Architecture

### 2.1 Component Tree
The application follows a modular, hierarchical structure built on Material UI:

```text
App (Root)
├── NotificationErrorBoundary (Error Capture)
│   └── NotificationProvider (Context / Auth)
│       └── Router (Navigation)
│           └── NotificationAppContent (Main Layout)
│               ├── AppBar (Branding & Badge)
│               ├── Routes
│               │   ├── NotificationListPage (Path: /)
│               │   │   ├── FilterTabsBar (Category Filters)
│               │   │   ├── NotificationCard (Item View)
│               │   │   └── PaginationControls (Nav)
│               │   └── PriorityInboxPage (Path: /priority)
│               │       └── NotificationCard (Ranked View)
│               └── MobileBottomNavigation (Mobile Only Nav)
```

### 2.2 State Management
- **Authentication Context**: The `NotificationContext` manages the global lifecycle of the API Bearer Token. It handles the initial handshake and distributes the token to hooks and components.
- **Custom Hook (`useNotifications`)**: Encapsulates all fetching, pagination, and type-filtering logic. It maintains the single source of truth for the active notification stream.

### 2.3 API Layer Design
The API layer (`notificationsApi.js`) is built using the Fetch API with deep logging integration. It abstracts query parameter construction and implements robust error handling for network failures or non-200 responses.

### 2.4 View Tracking
Viewed vs. unread state is tracked using a `Set` of notification IDs within the `useNotifications` hook.
- **Unread**: IDs not present in the `viewedNotificationIds` set (highlighted in bold/gradient).
- **Viewed**: IDs added to the set upon user click (muted colors/outline).

### 2.5 Responsive Design
The system employs a mobile-first approach using MUI's `sx` prop and Grid system:
- **Desktop**: Persistent AppBar with traditional navigation.
- **Mobile**: Simplified view with a persistent `BottomNavigation` for thumb-friendly switching between the feed and priority inbox.
- **Cards**: Flexible layouts that adapt typography and spacing based on viewport width.

---

## Stage 3: Logging & Audit Trail
Every critical event in the system is logged to the evaluation service:
- **Mounts**: Page and component visibility tracking.
- **Actions**: Filter changes, pagination events, and notification reads.
- **System**: Auth successes, API latencies, and network errors.
- **Errors**: Caught by the `NotificationErrorBoundary` for forensic analysis.
