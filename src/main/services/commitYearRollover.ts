import { link, lstat, mkdtemp, realpath, rm } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { FinanceData } from "../../domain/models";
import type { ExcelWorkbookRepository } from "../../infrastructure/spreadsheet/ExcelWorkbookRepository";
import type { NumbersMirrorService } from "../../infrastructure/spreadsheet/NumbersMirrorService";
import { WorkbookLockManager, type WorkbookLockLease } from "../../infrastructure/spreadsheet/WorkbookLockManager";
import type { WorkbookRevision, WorkbookRevisionGuard } from "../../infrastructure/spreadsheet/WorkbookRevisionGuard";

interface RolloverCommit {
  selectedPath: string;
  format: "excel" | "numbers";
  source: WorkbookRevision;
  data: FinanceData;
  repository: ExcelWorkbookRepository;
  mirror: NumbersMirrorService;
  revisions: WorkbookRevisionGuard;
  activate: (revision: WorkbookRevision, mirrorPath?: string) => Promise<void>;
}

async function assertVacant(filePath: string): Promise<void> {
  try {
    await lstat(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  throw new Error("ROLLOVER_DESTINATION_EXISTS");
}

async function publishNew(stagedPath: string, destination: string): Promise<void> {
  try {
    // The verified file stays on the same volume. link never replaces a directory entry.
    await link(stagedPath, destination);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error("ROLLOVER_DESTINATION_EXISTS", { cause: error });
    }
    await assertVacant(destination);
    throw new Error("ROLLOVER_CREATE_FAILED", { cause: error });
  }
}

async function prepareMirror(mirror: NumbersMirrorService, workbookPath: string, mirrorPath: string) {
  try {
    await mirror.mirror(workbookPath, mirrorPath, { verify: true });
    const output = await lstat(mirrorPath);
    if (!output.isFile() || output.size === 0) throw new Error("INVALID_NUMBERS_OUTPUT");
    return output;
  } catch (error) {
    throw new Error("ROLLOVER_MIRROR_FAILED", { cause: error });
  }
}

export async function commitYearRollover({
  selectedPath, format, source, data, repository, mirror, revisions, activate,
}: RolloverCommit): Promise<string> {
  if (!path.isAbsolute(selectedPath) || selectedPath.length > 4_096 || selectedPath.includes("\0")) {
    throw new Error("INVALID_WORKBOOK_PATH");
  }
  const extension = format === "numbers" ? ".numbers" : ".xlsx";
  const directory = await realpath(path.dirname(selectedPath));
  const selectedName = path.basename(selectedPath);
  const name = path.extname(selectedName).toLowerCase() === extension ? selectedName : selectedName + extension;
  const mirrorPath = format === "numbers" ? path.join(directory, name) : undefined;
  const workbookPath = path.join(directory, mirrorPath ? name.slice(0, -extension.length) + ".contami.xlsx" : name);
  await assertVacant(workbookPath);
  if (mirrorPath) await assertVacant(mirrorPath);
  await revisions.assertUnchanged(source, source.path);

  const staging = await mkdtemp(path.join(directory, ".contami-rollover-"));
  const stagedWorkbook = path.join(staging, path.basename(workbookPath));
  const stagedMirror = mirrorPath ? path.join(staging, path.basename(mirrorPath)) : undefined;
  const locks = new WorkbookLockManager();
  let sourceLease: WorkbookLockLease | undefined;
  let destinationLease: WorkbookLockLease | undefined;
  let published = false;
  const removeStaging = () => rm(staging, { recursive: true, force: true });
  try {
    let nextRevision: WorkbookRevision;
    let mirrorInfo;
    try {
      const prepared = await repository.save(stagedWorkbook, data);
      const reopened = await repository.loadWithUuidRepair(stagedWorkbook, { persistRepairs: false });
      // XLSX has no distinction between omitted optional fields and undefined.
      if (!isDeepStrictEqual(JSON.parse(JSON.stringify(data)), JSON.parse(JSON.stringify(reopened.data)))) {
        throw new Error("WORKBOOK_VERIFICATION_FAILED");
      }
      nextRevision = { ...prepared, path: workbookPath };
      if (stagedMirror) mirrorInfo = await prepareMirror(mirror, stagedWorkbook, stagedMirror);
      sourceLease = await locks.acquire(source.path);
      try {
        destinationLease = await locks.acquire(workbookPath);
      } catch (error) {
        if (error instanceof Error && (error.message === "WORKBOOK_LOCKED" || error.message === "WORKBOOK_LOCK_STALE")) {
          throw new Error("ROLLOVER_DESTINATION_BUSY", { cause: error });
        }
        throw error;
      }
      await revisions.assertUnchanged(source, source.path);
      await revisions.assertUnchanged(prepared, stagedWorkbook);
      await sourceLease.assertOwned();
      await destinationLease.assertOwned();
      if (mirrorPath) await assertVacant(mirrorPath);
      await publishNew(stagedWorkbook, workbookPath);
      published = true;
      if (stagedMirror && mirrorPath) await publishNew(stagedMirror, mirrorPath);
    } catch (error) {
      // Report the original failure even if temporary files also need recovery.
      await removeStaging().catch(() => undefined);
      throw error;
    }

    await removeStaging();
    await revisions.assertUnchanged(nextRevision, workbookPath);
    if (mirrorPath && mirrorInfo) {
      const finalMirror = await lstat(mirrorPath);
      if (!finalMirror.isFile() || finalMirror.dev !== mirrorInfo.dev || finalMirror.ino !== mirrorInfo.ino
        || finalMirror.size !== mirrorInfo.size || finalMirror.mtimeMs !== mirrorInfo.mtimeMs) {
        throw new Error("ROLLOVER_MIRROR_FAILED");
      }
    }
    await revisions.assertUnchanged(source, source.path);
    await sourceLease.assertOwned();
    await destinationLease.assertOwned();
    await activate(nextRevision, mirrorPath);
    return mirrorPath ?? workbookPath;
  } catch (error) {
    // A public name may already be in use elsewhere. Leave the verified copies for recovery.
    if (published) {
      const code = error instanceof Error && error.message === "ROLLOVER_DESTINATION_EXISTS"
        ? "ROLLOVER_DESTINATION_EXISTS_WITH_COPY"
        : "ROLLOVER_COPY_NOT_ACTIVATED";
      throw new Error(code, { cause: error });
    }
    throw error;
  } finally {
    await destinationLease?.release();
    await sourceLease?.release();
  }
}
