# Student API
Fix registration deadline references and protect logout; session revocation is enforced.
POST /auth/register now requires an admin token (existing accounts can still log in).
GET /auth/me, PATCH /auth/me (full_name,email,phone), POST /auth/change-password (current_password,new_password, minimum 6 characters) added. Password changes revoke all sessions.
Activity list/detail return registered_count and is_registered. No notification collection added.
Capacity check is not transaction-safe under concurrent requests; acceptable only for a low-concurrency demo until improved. Integration tests with MongoDB still required.
