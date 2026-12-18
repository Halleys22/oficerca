CREATE TABLE attachment_payloads (
 attachment_id TEXT PRIMARY KEY REFERENCES attachments(id) ON DELETE CASCADE,
 bytes BLOB NOT NULL
);
