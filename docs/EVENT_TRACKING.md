# Event tracking

## What is recorded

| Event | When | Properties |
|---|---|---|
| `page_viewed` | A page opens | none |
| `user_registered` | An account is created | none |
| `user_logged_in` | Login succeeds | `method` |
| `user_logged_out` | Log out is chosen | none |
| `task_created` | A task is saved | `task_id`, `priority` |
| `task_viewed` | A task page has loaded | `task_id` |
| `task_updated` | Fields other than status are saved | `task_id`, `fields` |
| `task_status_changed` | The status is saved | `task_id`, `from`, `to` |
| `task_deleted` | A task is deleted | `task_id` |
| `task_searched` | A search is applied | `query_length` |
| `task_filter_applied` | A filter changes | `status`, `priority`, `assignee` |
| `comment_added` | A comment is saved | `task_id`, `comment_id` |
| `test_event` | "Send test event" is used | `source` |

Events about changes are sent only after the API confirmed the change.

Search text, comment text, query strings and passwords are never recorded.

## How it works

1. The browser gives each event a unique id and puts it in a queue.
2. The queue is sent in batches of up to 20, about once per second. Failed batches are tried again with a growing delay. When the page closes, the rest is sent with `sendBeacon`.
3. The API validates the batch, then adds the user from the session and its own time. It doesn't accept a user sent by the browser.
4. MongoDB stores the event. The id is unique, so an event that is sent twice is stored once.

The queue is in memory. Events are lost if the browser is offline and the page is closed before the connection returns.

## Verify it

### In the app

1. Log in as `dewi@example.com` and open **Event tracking**.
2. Choose **Send test event**. The app sends a real event and then reads that same event back from MongoDB. Each step is marked only after it has happened.
3. Change a task's status, then come back. The event log shows `task_status_changed` with the old and new status. Open the row to see the full event.

### In the database

```bash
mongosh tasklane --eval "db.events.find().sort({ receivedAt: -1 }).limit(5)"
```

### With tests

- `npm run test:e2e` checks storage, repeated events, user identity, validation and admin-only access.
- `npm test` checks batching, retries and sending when the page closes.
- `npm run test:browser` checks the whole path from a click to the event log.
