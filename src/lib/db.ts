import type { DataStore } from "./types";
import { getFileStore } from "./adapters/fileStore";
import { getMongoStore } from "./adapters/mongoStore";

/**
 * Returns the active storage backend.
 *
 *  - If MONGODB_URI is set, use MongoDB (e.g. MongoDB Atlas).
 *  - Otherwise, fall back to a zero-config local file store so the app runs
 *    with no setup. This keeps the barrier to entry low for beginners.
 */
export function getStore(): DataStore {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    const dbName = process.env.MONGODB_DB?.trim() || "ops_playbook_hub";
    return getMongoStore(uri, dbName);
  }
  return getFileStore();
}

export function activeBackend(): "mongodb" | "local-file" {
  return process.env.MONGODB_URI?.trim() ? "mongodb" : "local-file";
}
