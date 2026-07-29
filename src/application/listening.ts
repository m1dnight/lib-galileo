import {
  addPlay,
  listAlbumsByBeetsIds,
  loveAlbum,
  unloveAlbum,
  type SidecarDatabase,
} from "../infrastructure/sidecar/database";

/**
 * Both functions check the album actually exists before writing: SQLite
 * leaves foreign keys unenforced unless every connection opts in, so this
 * guard is what keeps a typo'd beetsId from becoming an orphan row.
 */
async function ensureInLibrary(db: SidecarDatabase, beetsId: number, action: string): Promise<void> {
  const [album] = await listAlbumsByBeetsIds(db, [beetsId]);
  if (!album) {
    throw new Error(`${action}: album ${beetsId} is not in the library`);
  }
}

/**
 * Mark an album as loved — the "I discovered this and want to keep it"
 * gesture. Idempotent: loving again changes nothing, and lovedAt stays
 * the moment of first love.
 *
 * The loved list doubles as taste input: `listLovedAlbums` provides ready
 * beetsIds for recommendAlbums' `liked`, closing the loop from discovery
 * back into recommendation.
 */
export async function love(db: SidecarDatabase, beetsId: number, lovedAt: Date = new Date()): Promise<void> {
  await ensureInLibrary(db, beetsId, "love");
  await loveAlbum(db, beetsId, lovedAt);
}

/**
 * Take back a love. Idempotent like its counterpart — unloving an album
 * that was never loved is a no-op. Deliberately no library check: this
 * removes state, and it must keep working even for albums that have
 * since left the library.
 */
export async function unlove(db: SidecarDatabase, beetsId: number): Promise<void> {
  await unloveAlbum(db, beetsId);
}

/**
 * Append one listen to the play log. Every call is a new event — counts
 * and recency are queries over the log, not state kept here.
 */
export async function recordPlay(db: SidecarDatabase, beetsId: number, playedAt: Date = new Date()): Promise<void> {
  await ensureInLibrary(db, beetsId, "recordPlay");
  await addPlay(db, beetsId, playedAt);
}
