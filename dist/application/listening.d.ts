import { type SidecarDatabase } from "../infrastructure/sidecar/database";
/**
 * Mark an album as loved — the "I discovered this and want to keep it"
 * gesture. Idempotent: loving again changes nothing, and lovedAt stays
 * the moment of first love.
 *
 * The loved list doubles as taste input: `listLovedAlbums` provides ready
 * beetsIds for recommendAlbums' `liked`, closing the loop from discovery
 * back into recommendation.
 */
export declare function love(db: SidecarDatabase, beetsId: number, lovedAt?: Date): Promise<void>;
/**
 * Take back a love. Idempotent like its counterpart — unloving an album
 * that was never loved is a no-op. Deliberately no library check: this
 * removes state, and it must keep working even for albums that have
 * since left the library.
 */
export declare function unlove(db: SidecarDatabase, beetsId: number): Promise<void>;
/**
 * Append one listen to the play log. Every call is a new event — counts
 * and recency are queries over the log, not state kept here.
 */
export declare function recordPlay(db: SidecarDatabase, beetsId: number, playedAt?: Date): Promise<void>;
