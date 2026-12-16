# Request status flow

```mermaid
stateDiagram-v2
    [*] --> Pending : resident submits
    Pending --> UnderReview : staff starts review
    Pending --> Rejected : staff rejects (reason required)
    Pending --> Cancelled : resident cancels
    UnderReview --> Approved : staff approves
    UnderReview --> Rejected : staff rejects (reason required)
    Approved --> ReadyForPickup : staff marks ready
    ReadyForPickup --> Released : resident picks up
    Released --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

The rules live in `public/js/utils/status.js` and are enforced on the server in `PATCH /api/requests/:id/status`.
