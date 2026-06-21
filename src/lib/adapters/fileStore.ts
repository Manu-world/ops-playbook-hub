import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type {
  Activity,
  CreateRunbookInput,
  DataStore,
  HealthStatus,
  Revision,
  Runbook,
  UpdateRunbookInput,
} from "../types";
import { seedRunbooks } from "../seed";

interface DbShape {
  runbooks: Runbook[];
  revisions: Revision[];
  activity: Activity[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "db.json");

/**
 * Zero-config storage backend. Persists everything to ./.data/db.json so the
 * app works with no database installed. Reads/writes are serialized through a
 * simple in-process queue, which is plenty for local dev and tutorials.
 *
 * Note: this stores data on the local disk, so it is NOT shared between
 * multiple servers. Once you scale out behind a load balancer with Auto
 * Scaling, switch to MongoDB Atlas by setting MONGODB_URI.
 */
class FileStore implements DataStore {
  private cache: DbShape | null = null;
  private writeChain: Promise<void> = Promise.resolve();

  private async load(): Promise<DbShape> {
    if (this.cache) return this.cache;
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      this.cache = JSON.parse(raw) as DbShape;
    } catch {
      this.cache = { runbooks: [], revisions: [], activity: [] };
      await this.seedIfEmpty();
    }
    return this.cache;
  }

  private async persist(): Promise<void> {
    const data = this.cache;
    if (!data) return;
    this.writeChain = this.writeChain.then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
    });
    return this.writeChain;
  }

  private async seedIfEmpty(): Promise<void> {
    if (!this.cache) return;
    if (this.cache.runbooks.length > 0) return;
    for (const input of seedRunbooks) {
      await this.createRunbook(input);
    }
  }

  async listRunbooks(): Promise<Runbook[]> {
    const db = await this.load();
    return [...db.runbooks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getRunbook(id: string): Promise<Runbook | null> {
    const db = await this.load();
    return db.runbooks.find((r) => r.id === id) ?? null;
  }

  async createRunbook(input: CreateRunbookInput): Promise<Runbook> {
    const db = await this.load();
    const now = new Date().toISOString();
    const runbook: Runbook = {
      id: randomUUID(),
      title: input.title,
      description: input.description,
      content: input.content,
      currentVersion: 1,
      createdAt: now,
      updatedAt: now,
    };
    db.runbooks.push(runbook);

    db.revisions.push({
      id: randomUUID(),
      runbookId: runbook.id,
      version: 1,
      title: runbook.title,
      description: runbook.description,
      content: runbook.content,
      author: input.author || "anonymous",
      changeNote: input.changeNote || "Created runbook",
      createdAt: now,
    });

    db.activity.unshift({
      id: randomUUID(),
      type: "created",
      runbookId: runbook.id,
      runbookTitle: runbook.title,
      author: input.author || "anonymous",
      version: 1,
      createdAt: now,
    });

    await this.persist();
    return runbook;
  }

  async updateRunbook(id: string, input: UpdateRunbookInput): Promise<Runbook | null> {
    const db = await this.load();
    const runbook = db.runbooks.find((r) => r.id === id);
    if (!runbook) return null;

    const now = new Date().toISOString();
    const nextVersion = runbook.currentVersion + 1;

    runbook.title = input.title;
    runbook.description = input.description;
    runbook.content = input.content;
    runbook.currentVersion = nextVersion;
    runbook.updatedAt = now;

    db.revisions.push({
      id: randomUUID(),
      runbookId: runbook.id,
      version: nextVersion,
      title: runbook.title,
      description: runbook.description,
      content: runbook.content,
      author: input.author || "anonymous",
      changeNote: input.changeNote || "Updated runbook",
      createdAt: now,
    });

    db.activity.unshift({
      id: randomUUID(),
      type: "updated",
      runbookId: runbook.id,
      runbookTitle: runbook.title,
      author: input.author || "anonymous",
      version: nextVersion,
      createdAt: now,
    });

    await this.persist();
    return runbook;
  }

  async deleteRunbook(id: string): Promise<boolean> {
    const db = await this.load();
    const runbook = db.runbooks.find((r) => r.id === id);
    if (!runbook) return false;

    db.runbooks = db.runbooks.filter((r) => r.id !== id);
    db.revisions = db.revisions.filter((r) => r.runbookId !== id);
    db.activity.unshift({
      id: randomUUID(),
      type: "deleted",
      runbookId: runbook.id,
      runbookTitle: runbook.title,
      author: "anonymous",
      version: runbook.currentVersion,
      createdAt: new Date().toISOString(),
    });

    await this.persist();
    return true;
  }

  async listRevisions(runbookId: string): Promise<Revision[]> {
    const db = await this.load();
    return db.revisions
      .filter((r) => r.runbookId === runbookId)
      .sort((a, b) => b.version - a.version);
  }

  async getRevision(runbookId: string, version: number): Promise<Revision | null> {
    const db = await this.load();
    return (
      db.revisions.find((r) => r.runbookId === runbookId && r.version === version) ?? null
    );
  }

  async listActivity(limit = 20): Promise<Activity[]> {
    const db = await this.load();
    return db.activity.slice(0, limit);
  }

  async health(): Promise<HealthStatus> {
    await this.load();
    return {
      ok: true,
      backend: "local-file",
      detail: "Using local file store (.data/db.json). Set MONGODB_URI to use MongoDB.",
    };
  }
}

let instance: FileStore | null = null;

export function getFileStore(): FileStore {
  if (!instance) instance = new FileStore();
  return instance;
}
