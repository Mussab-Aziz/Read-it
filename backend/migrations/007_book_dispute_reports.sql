-- ─────────────────────────────────────────────────────────────────────────────
-- Book Dispute Reports & Messages
-- Run this migration against your database to enable the book dispute system.
-- ─────────────────────────────────────────────────────────────────────────────

-- Table: book_dispute_reports
-- Stores a claim that a published book infringes on rights (e.g. copyright).
CREATE TABLE IF NOT EXISTS book_dispute_reports (
  dispute_id   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id      UUID        NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
  reporter_id  UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  reason       VARCHAR(50) NOT NULL
                  CHECK (reason IN (
                    'copyright_infringement',
                    'unauthorized_upload',
                    'impersonation',
                    'counterfeit_content',
                    'other'
                  )),
  description  TEXT        NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open', 'in_progress', 'resolved', 'dismissed')),
  admin_note   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_book_id     ON book_dispute_reports(book_id);
CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_reporter_id ON book_dispute_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_status      ON book_dispute_reports(status);

-- Table: book_dispute_messages
-- Chat thread between the reporter and admin for a given dispute.
CREATE TABLE IF NOT EXISTS book_dispute_messages (
  message_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id      UUID        NOT NULL REFERENCES book_dispute_reports(dispute_id) ON DELETE CASCADE,
  sender_type     VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'admin')),
  sender_id       UUID        REFERENCES users(user_id) ON DELETE SET NULL,
  message         TEXT        NOT NULL,
  attachment_url  TEXT,
  attachment_name TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_dispute_messages_dispute_id ON book_dispute_messages(dispute_id);
