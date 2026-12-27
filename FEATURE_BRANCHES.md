# Feature branches waiting for release

Features built on their own branches, to be tested and then released. When a feature is released, move it to "Released" with the date.

- Frontend repo: [yash1302/Mail-tracker-UI](https://github.com/yash1302/Mail-tracker-UI), releases from `development` to `main`
- Backend repo: [yash1302/Mail-tracker-API](https://github.com/yash1302/Mail-tracker-API), releases to `main`

## Waiting for testing

| Feature | Frontend branch | Backend branch | Created | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| Automatic follow-ups | `feature/auto-followups` (from `development`) | `feature/auto-followups` (from `main`) | 2026-12-27 | Not tested | Up to 5 follow-ups per thread, sent by a cron job every minute until a reply is recorded (add-on or marked by hand), with a reminder before each send. Release the backend first: the frontend calls its new follow-up routes. |

## Released

| Feature | Frontend branch | Backend branch | Released |
| --- | --- | --- | --- |
| | | | |
