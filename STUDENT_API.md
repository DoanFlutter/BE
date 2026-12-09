# Student API
Use with FE branch feature/student-fe-completion.
Auth: login/logout, GET/PATCH me, change-password. Registration: GET /registers/my, POST /registers (activity_id), DELETE /registers/:activityId.
Notifications: GET /notifications, GET /notifications/unread-count, PATCH /notifications/read-all, PATCH /notifications/:id/read. All scoped to authenticated user. Registration events create server notifications. Notification writes are best effort; no push delivery.
Activity list/detail include registered_count and is_registered. Account creation requires admin token. No admin UI changes.
Capacity check still has a concurrent-request race. MongoDB integration testing required.
