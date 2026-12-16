# eBarangay: Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| RESIDENT_PROFILES : "has (residents only)"
    USERS ||--o{ REQUESTS : "submits"
    USERS ||--o{ REQUESTS : "updates (staff)"
    REQUEST_TYPES ||--o{ REQUESTS : "is requested as"

    USERS {
        int id PK
        string full_name
        string email UK
        string password_hash
        enum role "resident | staff"
        datetime created_at
    }
    RESIDENT_PROFILES {
        int id PK
        int user_id FK
        string purok
        string address
        date birthdate
        char contact_number
    }
    REQUEST_TYPES {
        int id PK
        string name UK
        string description
        decimal fee
        int processing_days
    }
    REQUESTS {
        int id PK
        int user_id FK
        int request_type_id FK
        string purpose
        enum status
        string rejection_reason
        decimal fee
        datetime date_requested
        date expected_release_date
        datetime date_released
        int updated_by FK
    }
```

Notes
- Passwords are stored only as bcrypt hashes.
- `requests.fee` is saved at submission time (after any senior discount), so later fee changes do not alter old requests.
- Deleting a user deletes their profile and requests. A document type that has requests cannot be deleted.
