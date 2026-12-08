CREATE TABLE execution_context (
    world_key TEXT NOT NULL,
    script_id TEXT NOT NULL,
    revision INTEGER NOT NULL,
    payload TEXT NOT NULL CHECK(json_valid(payload)),
    PRIMARY KEY(world_key,script_id)
) STRICT;
PRAGMA user_version=10;
