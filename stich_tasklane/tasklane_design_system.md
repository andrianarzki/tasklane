---
version: alpha
name: Tasklane
description: Design system for a role-based task management web app with comments and event tracking.
colors:
  primary: "#114B5F"
  on-primary: "#FFFFFF"
  primary-hover: "#0C3A4A"
  primary-soft: "#E0EDF1"
  background: "#F4F7F8"
  surface: "#FFFFFF"
  on-surface: "#15242B"
  on-surface-muted: "#53646C"
  border: "#DCE4E7"
  outline: "#74858D"
  todo: "#45555D"
  todo-soft: "#E8EDEF"
  in-progress: "#1D4FB8"
  in-progress-soft: "#E4ECFB"
  in-review: "#855400"
  in-review-soft: "#FDF0D5"
  done: "#1B6B3A"
  done-soft: "#E1F3E7"
  error: "#B3261E"
  on-error: "#FFFFFF"
  error-soft: "#FBE8E6"
typography:
  headline-lg:
    fontFamily: Public Sans
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Public Sans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
  title-md:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
  body-lg:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
  body-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  label-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-sm:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-error}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  input-border:
    backgroundColor: "{colors.outline}"
    height: 1px
  helper-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-sm}"
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  nav-item-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  status-todo:
    backgroundColor: "{colors.todo-soft}"
    textColor: "{colors.todo}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px 10px
  status-in-progress:
    backgroundColor: "{colors.in-progress-soft}"
    textColor: "{colors.in-progress}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px 10px
  status-in-review:
    backgroundColor: "{colors.in-review-soft}"
    textColor: "{colors.in-review}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px 10px
  status-done:
    backgroundColor: "{colors.done-soft}"
    textColor: "{colors.done}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px 10px
  alert-error:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.error}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px 16px
---

# Tasklane Design System

## Overview

Tasklane is a web app where a team creates, assigns, discusses and finishes tasks. People keep it open all day, so it should feel calm, quick to scan and dependable. Task titles and statuses are the most visible things on every screen; navigation and controls stay quiet.

The interface is light, flat and moderately dense. Petrol blue marks the main action and the current location. All other strong color carries meaning: a status, an overdue date or an error. Interface text is in English.

There are three roles:

| Capability | Member | Manager | Admin |
|---|---|---|---|
| View and comment on tasks | Yes | Yes | Yes |
| Create tasks | Yes | Yes | Yes |
| Edit tasks and change status | Own or assigned | All | All |
| Delete tasks | Own | All | All |
| Review event tracking | No | No | Yes |
| Manage users and roles | No | No | Yes |

Hide navigation and actions that a role cannot use.

## Colors

- **Primary (#114B5F):** main button, active navigation, links and focus rings. One primary button per view.
- **Background (#F4F7F8) and Surface (#FFFFFF):** the page is a cool light gray; tables, cards and dialogs are white.
- **On-surface (#15242B) and Muted (#53646C):** main text and secondary text such as dates and helper copy.
- **Border (#DCE4E7) and Outline (#74858D):** light dividers, and the darker edge around form fields.
- **Error (#B3261E):** delete actions, validation errors, overdue dates and Urgent priority.

Task statuses always use the same pair of colors:

| Status | Text | Background |
|---|---|---|
| To do | #45555D | #E8EDEF |
| In progress | #1D4FB8 | #E4ECFB |
| In review | #855400 | #FDF0D5 |
| Done | #1B6B3A | #E1F3E7 |

Priority is a small bar icon plus a word: Low, Medium, High or Urgent. Only Urgent is red; the others use muted text.

## Typography

Public Sans is used throughout. Weight and size create hierarchy.

- Page titles use headline-lg; dialog and section titles use headline-md.
- Table cells, form fields and buttons use 14px. Task descriptions and comments use body-lg for easier reading.
- Nothing is smaller than 12px. Labels and headings use sentence case.
- Counts, dates and times use tabular figures so columns line up.

## Layout

Spacing follows a 4px base, mostly in steps of 8px.

- **Desktop (1024px and up):** fixed 240px left sidebar, fluid content, 32px page padding, 1280px maximum content width.
- **Tablet (768–1023px):** sidebar collapses to a 72px icon rail with tooltips; 24px page padding.
- **Mobile (below 768px):** top bar and bottom navigation; 16px page padding; tables become stacked rows; filters open in a bottom sheet; dialogs become full screen.

The sidebar holds the Tasklane name, Tasks, Event tracking and Users, with the signed-in person's name, role and Log out at the bottom. Touch targets on mobile are at least 44px high.

## Elevation & Depth

Tables and cards sit flat on the background with a 1px border and no shadow. Only floating elements have a shadow: menus use `0 4px 12px rgba(21,36,43,0.12)` and dialogs use `0 16px 40px rgba(21,36,43,0.20)`. Dialogs sit above a 45% on-surface scrim.

## Shapes

Buttons and inputs have 8px corners, tables, cards and dialogs 12px, and checkboxes 4px. Status chips and avatars are fully round. Icons are simple outlines, 20px with a 1.5px stroke.

## Components

- **Buttons:** 40px high, 44px on mobile. Labels name the action: "Create task", "Save changes", "Delete task". While submitting, keep the label, add a small spinner and disable the button.
- **Inputs:** visible label above, helper or error text below. Focus is a 2px primary ring with a 2px offset. Errors have a red border, an icon and a message that says how to fix the problem.
- **Task table:** columns are Title, Status, Priority, Assignee, Due date and Comments. Rows are 56px high with light dividers and a hover tint. Clicking a header sorts and shows an arrow. A row menu holds Edit and Delete.
- **Toolbar:** search field, then Status, Priority and Assignee filters, then sort. Active filters appear below as removable chips with "Clear all".
- **Pagination:** result range on the left, page numbers with previous and next on the right.
- **Status chip:** always shows its text. On the task page it opens a menu to change the status.
- **Comments:** avatar, name, role, time, then the text. Oldest first, with the comment field at the end. Authors can edit or delete their own comments.
- **Toast:** bottom right on desktop, above the navigation on mobile. Confirms the result, such as "Task created".
- **Loading, empty and error states:** skeleton rows match the real layout. Empty states say what to do next and offer one action. Errors explain what failed and offer "Try again".

### Component Kit files

Styled HTML sticker sheets in `components/`, with `<!-- COMPONENT: name -->`
comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- Do keep status colors, labels and order identical on every screen.
- Do pair color with text or an icon every time.
- Do ask for confirmation before deleting, and name the item being deleted.
- Do keep filters, search and page in the URL so a view can be shared.
- Do meet WCAG AA contrast and support full keyboard use.
- Don't use gradients, glass effects, decorative illustrations or colored side stripes on cards.
- Don't put cards inside cards.
- Don't use status colors as decoration.
- Don't add features outside the screens below, such as chat, calendars, billing or time tracking.

## Screens

Generate one screen at a time by pasting its prompt. The rules above apply to all of them.

### 1. Log in (desktop, 1440px)

```text
Design the desktop log in page for Tasklane, a team task management app. Center a single white 400px form panel on the light gray background, with the Tasklane name above it. Heading: "Log in". Fields: Email, and Password with a show/hide button. Full-width primary button: "Log in". Below: "No account yet? Create an account" with the second sentence as a link. Show the failed state: an error message above the fields reading "Email or password is incorrect. Check both and try again." No illustration, social login or marketing text.
```

### 2. Create account (desktop, 1440px)

```text
Design the desktop registration page for Tasklane, using the same centered panel as the log in page. Heading: "Create an account". Fields: Full name, Email, Password with helper text "At least 8 characters", and Confirm password. Show an inline error under Confirm password: "Passwords don't match." Full-width primary button: "Create account". Below: "Already have an account? Log in". Do not include a role selector; new accounts are always Members.
```

### 3. Task list (desktop, 1440px)

```text
Design the main task list page for Tasklane on desktop, seen by an Admin. Left sidebar 240px: Tasks (active), Event tracking, Users; at the bottom "Dewi Lestari", "Admin" and Log out. Page title "Tasks" with a primary "Create task" button on the right. Toolbar: search field "Search tasks", filters Status, Priority and Assignee, and a sort menu "Due date". No filters are active. Below is a white table with columns Title, Status, Priority, Assignee, Due date, Comments and a row menu. Show these 8 rows:
1. Fix login redirect on expired session | In progress | Urgent | Raka Pratama | 4 Jan 2027 | 6
2. Add pagination to task endpoint | In review | High | Sari Wulandari | 5 Jan 2027 | 3
3. Write seed data for demo accounts | To do | Medium | Bima Santoso | 6 Jan 2027 | 0
4. Validate comment length on the server | To do | Medium | Raka Pratama | 7 Jan 2027 | 1
5. Set up indexes for task search | In progress | High | Sari Wulandari | 8 Jan 2027 | 4
6. Review role permissions with the team | In review | Medium | Dewi Lestari | 11 Jan 2027 | 2
7. Document the events endpoint | To do | Low | Bima Santoso | 12 Jan 2027 | 0
8. Update mobile navigation labels | Done | Low | Raka Pratama | 13 Jan 2027 | 5
Footer: "1–8 of 48 tasks" on the left, pages 1 to 6 on the right. Status is a tinted chip; priority is a small bar icon with text.
```

### 4. Task list (mobile, 390px)

```text
Design the mobile version of the Tasklane task list at 390px wide. Top bar: title "Tasks" and an avatar button. Below: a full-width search field and a "Filters" button showing "2". Active filter chips: "In progress", "High", and "Clear all". Tasks are stacked full-width rows with dividers, not a table. Each row shows the title on up to two lines, a status chip, priority, assignee avatar and due date. Show 2 matching tasks, both In progress and High: "Set up indexes for task search", Sari Wulandari, 8 Jan 2027; and "Add rate limiting to log in", Raka Pratama, 14 Jan 2027. Show "2 tasks" above the rows. A primary "Create task" button sits above a bottom navigation with Tasks (active), Events and Users.
```

### 5. Task detail and comments (desktop, 1440px)

```text
Design the desktop task detail page for Tasklane with the same sidebar. At the top: a "Back to tasks" link, then the title "Fix login redirect on expired session" with secondary "Edit" and a "Delete" text button in red on the right. Two columns. Left, wider: the description "When a session expires, people land on a blank page after logging in again. Send them back to the page they were on.", then "Comments (3)" with three comments from Raka Pratama, Sari Wulandari and Dewi Lestari, each with avatar, role and time, then a comment field and an "Add comment" primary button. Right, 300px: a plain list of properties: Status (In progress, opens a menu), Priority (Urgent), Assignee (Raka Pratama), Due date (4 Jan 2027), Created by (Dewi Lestari), Last updated (29 Dec 2026).
```

### 6. Task detail and comments (mobile, 390px)

```text
Design the mobile version of the Tasklane task detail page at 390px wide. Top bar: back arrow and a more menu containing Edit and Delete. Single column in this order: title "Fix login redirect on expired session", status chip that can be tapped to change, a compact property list (Priority, Assignee, Due date), description, then comments. A comment field with a send button stays fixed at the bottom of the screen.
```

### 7. Create task (desktop, 1440px)

```text
Design a "Create task" dialog, 560px wide, over the dimmed Tasklane task list. Fields: Title (required), Description (multi-line), then Status and Priority side by side, then Assignee and Due date side by side. Defaults: Status "To do", Priority "Medium", Assignee "Unassigned". Show an inline error under Title: "Enter a title for this task." Footer aligned right: secondary "Cancel" and primary "Create task". The edit dialog uses the same layout with the title "Edit task" and the button "Save changes".
```

### 8. Delete confirmation (desktop, 1440px)

```text
Design a small 420px confirmation dialog over the dimmed Tasklane task detail page. Heading: "Delete this task?". Text: "“Fix login redirect on expired session” and its comments will be permanently deleted." Footer aligned right: secondary "Cancel" and red "Delete task".
```

### 9. Event tracking (desktop, 1440px)

```text
Design the Event tracking page for Tasklane, visible to Admins only, with the same sidebar and "Event tracking" active. Its purpose is to review website events and prove they are captured correctly. Page title "Event tracking".
First section, "Verify tracking": short text "Send a test event and check that it was stored." with a primary "Send test event" button. Next to it, the latest result as three completed steps: "Sent from browser 10:42:07", "Received by API 10:42:07", "Stored in database 10:42:08".
Second section, "Event log": filters for Event name, User and Date range, then a table with columns Time, Event, User, Page and Details. Rows:
10:42:08 | test_event | Dewi Lestari | /events | source: verify_panel
10:41:30 | task_status_changed | Raka Pratama | /tasks/128 | to_do → in_progress
10:40:12 | comment_added | Sari Wulandari | /tasks/128 | comment_id: 512
10:38:55 | task_filter_applied | Bima Santoso | /tasks | status: in_review
10:37:20 | task_created | Dewi Lestari | /tasks | task_id: 131
10:36:02 | user_logged_in | Dewi Lestari | /login | method: password
Show one row expanded with its full JSON payload in monospace. Footer: "1–6 of 214 events" and pagination. No charts.
```

### 10. Users and roles (desktop, 1440px)

```text
Design the Users page for Tasklane, visible to Admins only, with the same sidebar and "Users" active. Page title "Users". A search field "Search by name or email" and a Role filter. Table columns: Name with avatar, Email, Role, Joined. Role is a dropdown in each row. Rows: Dewi Lestari, dewi@example.com, Admin; Sari Wulandari, sari@example.com, Manager; Raka Pratama, raka@example.com, Member; Bima Santoso, bima@example.com, Member. Dewi's role dropdown is disabled with the helper text "You can't change your own role." Footer: "1–4 of 4 users".
```

### 11. Empty, loading and error states (desktop, 1440px)

```text
Design three versions of the Tasklane task list content area, side by side on one canvas. Loading: 8 skeleton rows matching the table layout. No results: heading "No tasks match these filters", text "Remove a filter or try a different search.", secondary button "Clear filters". Error: heading "Tasks couldn't be loaded", text "Check your connection and try again.", secondary button "Try again". Keep the page title and toolbar visible in all three. No illustrations.
```
