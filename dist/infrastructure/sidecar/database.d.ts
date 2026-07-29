import { NewAlbum, NewSong, SongEmbedding, AlbumEmbedding, EmbeddingModel, Song, Album, Play } from "./schema";
/**
 * Embeddings cross this module's boundary as unit vectors, never as blobs:
 * reads decode and re-normalize (vectors stored before normalization was
 * centralized can be shorter than unit length and would under-vote in
 * every centroid and mean), writes encode. The blob is a storage detail,
 * and this is the one module that knows about it.
 */
export type SongEmbeddingRecord = Omit<SongEmbedding, "embedding"> & {
    embedding: Float32Array;
};
export type AlbumEmbeddingRecord = Omit<AlbumEmbedding, "embedding"> & {
    embedding: Float32Array;
};
/** A song or album embedding to store, keyed by the beets id it belongs to. */
export interface NewEmbedding {
    beetsId: number;
    model: EmbeddingModel;
    embedding: Float32Array;
}
export type SidecarDatabase = ReturnType<typeof openDatabase>;
export declare function openDatabase(database: string): import("drizzle-orm/libsql").LibSQLDatabase<import("drizzle-orm").EmptyRelations> & {
    $client: import("@libsql/client").Client;
};
export declare function migrate(db: SidecarDatabase): Promise<void>;
export declare function addAlbums(db: SidecarDatabase, albums: NewAlbum[]): Promise<void>;
export declare function addSongs(db: SidecarDatabase, songs: NewSong[]): Promise<void>;
export declare function addAlbum(db: SidecarDatabase, album: NewAlbum): Promise<void>;
export declare function listSongsWithoutEmbedding(db: SidecarDatabase, model: EmbeddingModel): Promise<Song[]>;
export declare function listSongsForAlbum(db: SidecarDatabase, beetsAlbumId: number): Promise<Song[]>;
export declare function listAlbumsWithoutEmbedding(db: SidecarDatabase, model: EmbeddingModel): Promise<Album[]>;
/**
 * Albums whose songs all have an embedding for the given model but that lack
 * an album embedding themselves, with those songs preloaded — i.e. albums
 * ready to have an album embedding computed. Albums without any songs are
 * excluded.
 */
export declare function listEmbeddable(db: SidecarDatabase, model: EmbeddingModel): Promise<(Album & {
    songs: (Song & {
        embedding: Float32Array;
    })[];
})[]>;
export declare function listSongEmbeddings(db: SidecarDatabase, beetsId: number): Promise<SongEmbeddingRecord[]>;
export declare function listAlbumsByBeetsIds(db: SidecarDatabase, beetsIds: readonly number[]): Promise<Album[]>;
export declare function listAlbumEmbeddings(db: SidecarDatabase, model: EmbeddingModel): Promise<AlbumEmbeddingRecord[]>;
export type AlbumWithSongTitles = Album & {
    songTitles: string[];
};
/**
 * Every album with the titles of its songs — the searchable text of the
 * library. A left join, so albums without any songs still appear (they
 * are still findable by artist and title).
 */
export declare function listAlbumsWithSongTitles(db: SidecarDatabase): Promise<AlbumWithSongTitles[]>;
export type AlbumWithEmbedding = Album & {
    embedding: Float32Array;
};
/**
 * Every album together with its embedding for the given model, decoded to
 * a unit vector — the blob is a storage encoding, and hiding it is this
 * layer's job. Re-normalized on load because vectors stored before
 * normalization was centralized can be shorter than unit length and would
 * otherwise under-vote in every centroid and mean.
 *
 * Albums not yet embedded for the model are absent — the inner join makes
 * an embedding without an album (or vice versa) unrepresentable rather
 * than something callers must check for.
 */
export declare function listAlbumsWithEmbedding(db: SidecarDatabase, model: EmbeddingModel): Promise<AlbumWithEmbedding[]>;
export declare function addSongEmbedding(db: SidecarDatabase, { beetsId, model, embedding }: NewEmbedding): Promise<void>;
export declare function addAlbumEmbedding(db: SidecarDatabase, { beetsId, model, embedding }: NewEmbedding): Promise<void>;
export declare function addSong(db: SidecarDatabase, song: NewSong): Promise<void>;
export declare function addPlay(db: SidecarDatabase, beetsId: number, playedAt: Date): Promise<void>;
/** All plays of one album, oldest first. */
export declare function listPlays(db: SidecarDatabase, beetsId: number): Promise<Play[]>;
/**
 * Mark an album as loved. Idempotent: loving an already-loved album keeps
 * the original row, so lovedAt remains the moment of first love.
 */
export declare function loveAlbum(db: SidecarDatabase, beetsId: number, lovedAt: Date): Promise<void>;
export declare function unloveAlbum(db: SidecarDatabase, beetsId: number): Promise<void>;
/** Every loved album with its metadata, most recently loved first. */
export declare function listLovedAlbums(db: SidecarDatabase): Promise<(Album & {
    lovedAt: Date;
})[]>;
