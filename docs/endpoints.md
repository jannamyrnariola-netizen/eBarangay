# eBarangay REST API

All responses look like `{ "success": true|false, "data": ..., "message": "...", "errors": { field: "text" } }`.
Sessions use an httpOnly cookie (`ebarangay.sid`).

| Method | Route | Who | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | public | Create a resident account and log in | 201 | 400 validation, 409 email taken, 429 too many attempts |
| POST | `/api/auth/login` | public | Log in | 200 | 400, 401 wrong credentials, 429 |
| POST | `/api/auth/logout` | any | End the session | 200 | |
| GET | `/api/auth/me` | logged in | Current user | 200 | 401 |
| GET | `/api/request-types` | public | List documents, fees, processing days | 200 | |
| POST | `/api/requests` | resident | Submit a request (fee and release date computed by the server) | 201 | 400, 401, 403 |
| GET | `/api/requests/mine` | resident | Own requests, newest first | 200 | 401, 403 |
| PATCH | `/api/requests/:id/cancel` | resident | Cancel own request while Pending | 200 | 404 not yours, 409 not pending |
| GET | `/api/requests?status=&q=` | staff | All requests; filter by status, search resident, document or purpose | 200 | 400 bad status, 403 |
| GET | `/api/requests/stats` | staff | Count per status | 200 | 403 |
| PATCH | `/api/requests/:id/status` | staff | Move to the next status (`rejectionReason` required for Rejected) | 200 | 400, 404, 409 invalid transition |

Example: `PATCH /api/requests/6/status` with `{ "status": "Rejected", "rejectionReason": "Missing valid ID" }`
