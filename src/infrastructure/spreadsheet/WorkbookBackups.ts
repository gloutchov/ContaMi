import { createHash, randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { copyFile, lstat, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { APP_CONFIG } from "../../config/appConfig";
import type { WorkbookRevision, WorkbookRevisionGuard } from "./WorkbookRevisionGuard";

const backupName = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}\.xlsx$/;

export function workbookBackupDirectory(filePath: string): string {
  const name = path.basename(filePath);
  const identity = createHash("sha256").update(name).digest("hex");
  return path.join(path.dirname(filePath), ".contami-backups", "by-workbook", identity, name);
}

export async function createWorkbookBackup(filePath: string, expected: WorkbookRevision, revisions: WorkbookRevisionGuard): Promise<void> {
  const directory = workbookBackupDirectory(filePath);
  const namespace = path.dirname(path.dirname(directory));
  // Check each managed directory independently before writing or rotating its contents.
  for (const component of [path.dirname(namespace), namespace, path.dirname(directory), directory]) {
    await mkdir(component, { recursive: true, mode: 0o700 });
    if (!(await lstat(component)).isDirectory()) throw new Error("WORKBOOK_BACKUP_UNAVAILABLE");
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(directory, `${stamp}-${randomUUID()}.xlsx`);
  try {
    await copyFile(filePath, backupPath, constants.COPYFILE_EXCL);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error("WORKBOOK_CHANGED_EXTERNALLY", { cause: error });
    }
    throw error;
  }
  try {
    const backupRevision = await revisions.capture(backupPath);
    if (backupRevision.sha256 !== expected.sha256) throw new Error("WORKBOOK_CHANGED_EXTERNALLY");
  } catch (error) {
    await rm(backupPath, { force: true }).catch(() => undefined);
    throw error;
  }
  const files = (await readdir(directory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && backupName.test(entry.name))
    .map((entry) => entry.name)
    .sort()
    .reverse();
  for (const old of files.slice(APP_CONFIG.workbook.backupLimit)) {
    await rm(path.join(directory, old), { force: true });
  }
}
