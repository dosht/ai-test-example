# Validate Todo App: Find and Document Bugs

## Description

Test the Todo App at http://localhost:3000. It has add, toggle, delete, and filter functionality. Find all bugs.

## Acceptance Criteria

### AC1: Delete Functionality

- [-] Deleting a todo permanently removes it
  - BUG: Delete sets `hidden: true` on the todo instead of removing it from state. The item disappears visually but is still saved in localStorage. Repro: add a todo, click Delete, reload — it reappears.
- [-] Deleted todos do not reappear after page refresh
  - BUG: Same root cause — hidden todos persist in localStorage and reappear on reload.

### AC2: Status Counter

- [-] Completed count in footer accurately reflects completed todos
  - BUG: Completed count is hardcoded to `0`. Toggling todos never increments it. Repro: add a todo, check it off, footer still shows "0 completed".
- [-] Counts update correctly when toggling todos
  - BUG: Same root cause — completed count never changes regardless of toggle state.

### AC3: Filter Functionality

- [-] "Active" filter shows only incomplete todos
  - BUG: Active filter returns `true` for all todos. Repro: add a todo, check it off, click "Active" — completed todo remains visible.
- [x] "Completed" filter shows only completed todos
- [x] "All" filter shows all todos

## Test Plan

Test file: `tests/e2e/todo-bugs.spec.ts`

### T1: App loads and todos can be added (FOUNDATION)

Given the user navigates to http://localhost:3000:
- [x] T1.1 Page loads — "Todo App" heading is visible
- [x] T1.2 User types "Test todo 1" and clicks Add — item appears in the list
- [x] T1.3 User types "Test todo 2" and clicks Add — item appears in the list
- AC: 1.1, 2.1, 3.1

### T2: Delete functionality

Depends on: T1

Given the user has added two todos:
- [-] T2.1 User clicks Delete on "Test todo 1" — item is removed from the list immediately
- [-] T2.2 User reloads the page — deleted todo does not reappear
  - FAIL: Deleted todo reappears after reload because it is only hidden in state, not removed from localStorage
- AC: 1.1, 1.2

### T3: Status counter accuracy

Depends on: T1

Given the user has added "Count todo A" and "Count todo B":
- [x] T3.1 Footer shows "2 active, 0 completed" initially
- [-] T3.2 User toggles "Count todo A" as complete — footer shows "1 active, 1 completed"
  - FAIL: Footer shows "1 active, 0 completed" — completed count is always 0
- [-] T3.3 User toggles "Count todo B" as complete — footer shows "0 active, 2 completed"
  - FAIL: Footer shows "0 active, 0 completed"
- [-] T3.4 User untoggles "Count todo A" — footer shows "1 active, 1 completed"
  - FAIL: Footer shows "1 active, 0 completed"
- AC: 2.1, 2.2

### T4: Filter — Active

Depends on: T1

Given the user has one completed and one active todo:
- [-] T4.1 User clicks "Active" filter — only the incomplete todo is visible
  - FAIL: Both todos remain visible — Active filter shows all todos regardless of completion state
- AC: 3.1

### T5: Filter — Completed

Depends on: T1

Given the user has one completed and one active todo:
- [x] T5.1 User clicks "Completed" filter — only the completed todo is visible
- AC: 3.2

### T6: Filter — All

Depends on: T1

Given the user has one completed and one active todo and "Active" filter is selected:
- [x] T6.1 User clicks "All" filter — both todos are visible
- AC: 3.3

## Selector Map

| AC | Element Description | Selector / data-testid | Notes |
|----|---------------------|------------------------|-------|
| T1 | Page heading | `[data-testid="app-title"]` | Pre-existing |
| T1 | Todo input | `[data-testid="todo-input"]` | Pre-existing |
| T1 | Add button | `[data-testid="add-button"]` | Pre-existing |
| T1-T6 | Todo list | `[data-testid="todo-list"]` | Pre-existing |
| T3 | Status text | `[data-testid="status-text"]` | Pre-existing |
| T4 | Active filter button | `[data-testid="filter-active"]` | Pre-existing |
| T5 | Completed filter button | `[data-testid="filter-completed"]` | Pre-existing |
| T6 | All filter button | `[data-testid="filter-all"]` | Pre-existing |
