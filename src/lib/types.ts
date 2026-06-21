export interface Runbook {
  id: string;
  title: string;
  description: string;
  content: string;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface Revision {
  id: string;
  runbookId: string;
  version: number;
  title: string;
  description: string;
  content: string;
  author: string;
  changeNote: string;
  createdAt: string;
}

export type ActivityType = "created" | "updated" | "deleted";

export interface Activity {
  id: string;
  type: ActivityType;
  runbookId: string;
  runbookTitle: string;
  author: string;
  version: number;
  createdAt: string;
}

export interface CreateRunbookInput {
  title: string;
  description: string;
  content: string;
  author: string;
  changeNote?: string;
}

export interface UpdateRunbookInput {
  title: string;
  description: string;
  content: string;
  author: string;
  changeNote?: string;
}

export interface HealthStatus {
  ok: boolean;
  backend: "mongodb" | "local-file";
  detail: string;
}

/**
 * A storage backend. Two implementations exist:
 *  - MongoDB (used when MONGODB_URI is set)
 *  - Local file store (the zero-config default)
 */
export interface DataStore {
  listRunbooks(): Promise<Runbook[]>;
  getRunbook(id: string): Promise<Runbook | null>;
  createRunbook(input: CreateRunbookInput): Promise<Runbook>;
  updateRunbook(id: string, input: UpdateRunbookInput): Promise<Runbook | null>;
  deleteRunbook(id: string): Promise<boolean>;
  listRevisions(runbookId: string): Promise<Revision[]>;
  getRevision(runbookId: string, version: number): Promise<Revision | null>;
  listActivity(limit?: number): Promise<Activity[]>;
  health(): Promise<HealthStatus>;
}
