-- +goose Up
CREATE EXTENSION unaccent;

CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT uuidv7(),
    full_name     text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 100),
    email         text NOT NULL CHECK (char_length(email) BETWEEN 1 AND 254),
    password_hash text, -- null nếu chỉ đăng nhập bằng Google
    phone         text CHECK (char_length(phone) <= 20),
    portfolio_url text CHECK (char_length(portfolio_url) <= 2048),
    version       integer NOT NULL DEFAULT 1,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_key ON users (lower(email));

CREATE TABLE sessions (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id    uuid NOT NULL REFERENCES users (id),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

CREATE TABLE refresh_tokens (
    token_hash bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32), -- SHA-256
    session_id uuid NOT NULL REFERENCES sessions (id),
    used_at    timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX refresh_tokens_session_id_idx ON refresh_tokens (session_id);

-- +goose Down
DROP TABLE refresh_tokens;
DROP TABLE sessions;
DROP TABLE users;
DROP EXTENSION unaccent;
