import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { appSettingsSchema, type AppSettings } from "../../shared/contracts";

const DEFAULT_SETTINGS: AppSettings = {
  language: "system",
  theme: "system",
  workbookFormat: "excel",
};

export class SettingsService {
  private readonly filePath: string;
  private pendingUpdate = Promise.resolve();

  constructor(userDataPath: string) {
    this.filePath = path.join(userDataPath, "settings.json");
  }

  async get(): Promise<AppSettings> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      return appSettingsSchema.parse(JSON.parse(raw));
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  update(patch: Partial<AppSettings>): Promise<AppSettings> {
    const update = this.pendingUpdate.then(() => this.writeUpdate(patch));
    this.pendingUpdate = update.then(() => undefined, () => undefined);
    return update;
  }

  private async writeUpdate(patch: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.get();
    const next = appSettingsSchema.parse({ ...current, ...patch });
    await mkdir(path.dirname(this.filePath), { recursive: true });
    const temporary = `${this.filePath}.tmp-${randomUUID()}`;
    const handle = await open(temporary, "wx", 0o600);
    try {
      try {
        await handle.writeFile(`${JSON.stringify(next, null, 2)}\n`, "utf8");
      } finally {
        await handle.close();
      }
      await rename(temporary, this.filePath);
    } catch (error) {
      // The settings file is the activation point. Cleanup must not mask a failed commit.
      await rm(temporary, { force: true }).catch(() => undefined);
      throw error;
    }
    return next;
  }
}
