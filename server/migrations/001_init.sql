-- Liwa Roots schema. Every record belongs to a workspace: the permanent `live`
-- network or a short-lived `demo` sandbox created for one visitor.

CREATE TABLE workspaces (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL CHECK (kind IN ('demo', 'live')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at  TEXT
);

CREATE TABLE farms (
  id           INTEGER PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  contact      TEXT NOT NULL DEFAULT '',
  photo        TEXT NOT NULL DEFAULT 'mission-farmer.webp',
  alt          TEXT NOT NULL DEFAULT 'A grower tending a date palm grove',
  fictional    INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (workspace_id, name)
);

CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  workspace_id  TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  role          TEXT NOT NULL CHECK (role IN ('member', 'farmer')),
  name          TEXT NOT NULL,
  email         TEXT,
  password_hash TEXT,
  farm_id       INTEGER REFERENCES farms(id) ON DELETE SET NULL,
  is_demo       INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX users_email ON users (workspace_id, email) WHERE email IS NOT NULL;

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at  TEXT NOT NULL
);

-- One-time codes that let another device join a demo sandbox in the counterpart role.
CREATE TABLE join_codes (
  code        TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  TEXT NOT NULL,
  used_at     TEXT
);

CREATE TABLE projects (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  id           TEXT NOT NULL,
  farm_id      INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  category     TEXT NOT NULL,
  variety      TEXT NOT NULL,
  location     TEXT NOT NULL,
  description  TEXT NOT NULL,
  photo        TEXT NOT NULL,
  alt          TEXT NOT NULL,
  status       TEXT NOT NULL,
  stage        INTEGER NOT NULL,
  care_label   TEXT NOT NULL,
  season       TEXT NOT NULL,
  expected     TEXT NOT NULL,
  shared       INTEGER NOT NULL,
  position     INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE care_notes (
  id           INTEGER PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  project_id   TEXT NOT NULL,
  date_label   TEXT NOT NULL,
  note         TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (workspace_id, project_id) REFERENCES projects(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE memberships (
  id               INTEGER PRIMARY KEY,
  workspace_id     TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  programme        TEXT NOT NULL CHECK (programme IN ('Family', 'Education')),
  plan             TEXT NOT NULL,
  cycle            TEXT NOT NULL CHECK (cycle IN ('Monthly', 'Annual')),
  gift             INTEGER NOT NULL DEFAULT 0,
  education_farm_id INTEGER REFERENCES farms(id) ON DELETE SET NULL,
  planting_farm_id INTEGER REFERENCES farms(id) ON DELETE SET NULL,
  planting_crop    TEXT,
  legacy           INTEGER NOT NULL DEFAULT 0, -- seeded fixture without an explicit programme
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE membership_projects (
  membership_id INTEGER NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  project_id    TEXT NOT NULL,
  custom_name   TEXT,
  position      INTEGER NOT NULL,
  PRIMARY KEY (membership_id, project_id)
);

CREATE TABLE harvest_batches (
  workspace_id    TEXT NOT NULL,
  id              TEXT NOT NULL,
  project_id      TEXT NOT NULL,
  grams           INTEGER NOT NULL CHECK (grams >= 0),
  status          TEXT NOT NULL CHECK (status IN ('Growing', 'Harvesting', 'Ready to collect', 'Allocated', 'Processing', 'Completed')),
  family_grams    INTEGER,
  giving_grams    INTEGER,
  fulfilment      TEXT CHECK (fulfilment IN ('Home delivery', 'Farm collection')),
  donation_support_grams INTEGER,
  donation_sale_grams    INTEGER,
  donation_status TEXT CHECK (donation_status IN ('Allocated', 'Processing', 'Completed')),
  allocated_by    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  allocated_at    TEXT,
  position        INTEGER NOT NULL,
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, project_id) REFERENCES projects(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE listings (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  id           TEXT NOT NULL,
  farm_id      INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  detail       TEXT NOT NULL DEFAULT '',
  category     TEXT NOT NULL,
  price_fils   INTEGER NOT NULL CHECK (price_fils > 0),
  icon         TEXT NOT NULL DEFAULT 'basket',
  available    INTEGER NOT NULL DEFAULT 1,
  position     INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE orders (
  id            INTEGER PRIMARY KEY,
  workspace_id  TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  farm_id       INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  guest_name    TEXT,
  guest_contact TEXT,
  status        TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Completed')),
  total_fils    INTEGER NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE order_items (
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  listing_id  TEXT NOT NULL,
  name        TEXT NOT NULL,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_fils   INTEGER NOT NULL
);

CREATE TABLE experiences (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  id           TEXT NOT NULL,
  farm_id      INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  date_label   TEXT NOT NULL,
  detail       TEXT NOT NULL,
  capacity     INTEGER NOT NULL CHECK (capacity > 0),
  position     INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE bookings (
  id            INTEGER PRIMARY KEY,
  workspace_id  TEXT NOT NULL,
  experience_id TEXT NOT NULL,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seats         INTEGER NOT NULL CHECK (seats > 0),
  status        TEXT NOT NULL CHECK (status IN ('Requested', 'Confirmed', 'Completed')),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (workspace_id, experience_id, user_id),
  FOREIGN KEY (workspace_id, experience_id) REFERENCES experiences(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE votes (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic        TEXT NOT NULL CHECK (topic IN ('crop', 'product')),
  choice       TEXT NOT NULL,
  updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (workspace_id, user_id, topic)
);

CREATE TABLE farm_updates (
  id           INTEGER PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  farm_id      INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  message      TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Append-only activity log: feeds live updates, farm activity and the public impact figures.
CREATE TABLE activity_events (
  id           INTEGER PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  type         TEXT NOT NULL,
  actor_id     INTEGER,
  payload      TEXT NOT NULL DEFAULT '{}',
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX activity_by_workspace ON activity_events (workspace_id, id);
CREATE INDEX activity_by_type ON activity_events (type);

-- Feedback is kept even when a demo sandbox expires: it is evidence from real testers.
CREATE TABLE feedback (
  id           INTEGER PRIMARY KEY,
  workspace_id TEXT,
  workspace_kind TEXT,
  user_id      INTEGER,
  role         TEXT,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message      TEXT NOT NULL DEFAULT '',
  page         TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Aggregate counters that survive sandbox cleanup, so impact figures stay honest over time.
CREATE TABLE counters (
  name  TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
