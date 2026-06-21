import { randomUUID } from "crypto";
import { Collection, Db, MongoClient } from "mongodb";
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

// Cache the client across hot reloads in dev and across requests in prod.
let clientPromise: Promise<MongoClient> | null = null;

function getClient(uri: string): Promise<MongoClient> {
  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  return clientPromise;
}

/**
 * MongoDB backend, used automatically when MONGODB_URI is set. Works with
 * MongoDB Atlas or any MongoDB instance. Documents use a string `id` field
 * (separate from Mongo's _id) so the rest of the app stays storage-agnostic.
 */
class MongoStore implements DataStore {
  private uri: string;
  private dbName: string;

  constructor(uri: string, dbName: string) {
    this.uri = uri;
    this.dbName = dbName;
  }

  private async db(): Promise<Db> {
    const client = await getClient(this.uri);
    return client.db(this.dbName);
  }

  private async runbooks(): Promise<Collection<Runbook>> {
    return (await this.db()).collection<Runbook>("runbooks");
  }

  private async revisions(): Promise<Collection<Revision>> {
    return (await this.db()).collection<Revision>("revisions");
  }

  private async activity(): Promise<Collection<Activity>> {
    return (await this.db()).collection<Activity>("activity");
  }

  private async seedIfEmpty(): Promise<void> {
    const col = await this.runbooks();
    const count = await col.estimatedDocumentCount();
    if (count > 0) return;
    for (const input of seedRunbooks) {
      await this.createRunbook(input);
    }
  }

  async listRunbooks(): Promise<Runbook[]> {
    await this.seedIfEmpty();
    const col = await this.runbooks();
    const docs = await col.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
    return docs;
  }

  async getRunbook(id: string): Promise<Runbook | null> {
    const col = await this.runbooks();
    return col.findOne({ id }, { projection: { _id: 0 } });
  }

  async createRunbook(input: CreateRunbookInput): Promise<Runbook> {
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
    (await this.runbooks()).insertOne({ ...runbook });

    await (await this.revisions()).insertOne({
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

    await (await this.activity()).insertOne({
      id: randomUUID(),
      type: "created",
      runbookId: runbook.id,
      runbookTitle: runbook.title,
      author: input.author || "anonymous",
      version: 1,
      createdAt: now,
    });

    return runbook;
  }

  async updateRunbook(id: string, input: UpdateRunbookInput): Promise<Runbook | null> {
    const existing = await this.getRunbook(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const nextVersion = existing.currentVersion + 1;

    const updated: Runbook = {
      ...existing,
      title: input.title,
      description: input.description,
      content: input.content,
      currentVersion: nextVersion,
      updatedAt: now,
    };

    await (await this.runbooks()).updateOne(
      { id },
      {
        $set: {
          title: updated.title,
          description: updated.description,
          content: updated.content,
          currentVersion: updated.currentVersion,
          updatedAt: updated.updatedAt,
        },
      },
    );

    await (await this.revisions()).insertOne({
      id: randomUUID(),
      runbookId: id,
      version: nextVersion,
      title: updated.title,
      description: updated.description,
      content: updated.content,
      author: input.author || "anonymous",
      changeNote: input.changeNote || "Updated runbook",
      createdAt: now,
    });

    await (await this.activity()).insertOne({
      id: randomUUID(),
      type: "updated",
      runbookId: id,
      runbookTitle: updated.title,
      author: input.author || "anonymous",
      version: nextVersion,
      createdAt: now,
    });

    return updated;
  }

  async deleteRunbook(id: string): Promise<boolean> {
    const existing = await this.getRunbook(id);
    if (!existing) return false;

    await (await this.runbooks()).deleteOne({ id });
    await (await this.revisions()).deleteMany({ runbookId: id });
    await (await this.activity()).insertOne({
      id: randomUUID(),
      type: "deleted",
      runbookId: id,
      runbookTitle: existing.title,
      author: "anonymous",
      version: existing.currentVersion,
      createdAt: new Date().toISOString(),
    });

    return true;
  }

  async listRevisions(runbookId: string): Promise<Revision[]> {
    const col = await this.revisions();
    return col
      .find({ runbookId }, { projection: { _id: 0 } })
      .sort({ version: -1 })
      .toArray();
  }

  async getRevision(runbookId: string, version: number): Promise<Revision | null> {
    const col = await this.revisions();
    return col.findOne({ runbookId, version }, { projection: { _id: 0 } });
  }

  async listActivity(limit = 20): Promise<Activity[]> {
    const col = await this.activity();
    return col
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }

  async health(): Promise<HealthStatus> {
    try {
      await (await this.db()).command({ ping: 1 });
      return { ok: true, backend: "mongodb", detail: `Connected to database "${this.dbName}".` };
    } catch (err) {
      return {
        ok: false,
        backend: "mongodb",
        detail: err instanceof Error ? err.message : "MongoDB ping failed.",
      };
    }
  }
}

let instance: MongoStore | null = null;

export function getMongoStore(uri: string, dbName: string): MongoStore {
  if (!instance) instance = new MongoStore(uri, dbName);
  return instance;
}
