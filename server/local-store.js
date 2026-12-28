import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

// Only the Vite middleware and tests use SQLite. Never expose the database as a static file.
export function localStore(path = ":memory:") {
  const db = new DatabaseSync(path);
  db.exec(
    "CREATE TABLE IF NOT EXISTS books(owner TEXT PRIMARY KEY, data TEXT NOT NULL, revision TEXT NOT NULL)",
  );
  const read = db.prepare("SELECT data,revision FROM books WHERE owner=?");
  const create = db.prepare("INSERT OR IGNORE INTO books VALUES(?,?,?)");
  const change = db.prepare(
    "UPDATE books SET data=?,revision=? WHERE owner=? AND revision=?",
  );
  const remove = db.prepare("DELETE FROM books WHERE owner=? AND revision=?");
  return {
    read(owner) {
      const row = read.get(owner);
      return row
        ? { data: JSON.parse(row.data), etag: row.revision }
        : { data: null, etag: null };
    },
    write(owner, looks, etag) {
      const data = JSON.stringify(looks);
      const revision = randomUUID();
      const result = !looks
        ? remove.run(owner, etag)
        : etag
          ? change.run(data, revision, owner, etag)
          : create.run(owner, data, revision);
      return result.changes === 1;
    },
  };
}
