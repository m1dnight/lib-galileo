export declare const albumsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "albums";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        artist: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        title: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        artPath: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        genre: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "albums";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
export declare const songsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "songs";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsAlbumId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        title: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        path: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "string";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        lengthSeconds: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "songs";
            dataType: "number double";
            data: number;
            driverParam: number;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
export declare const EMBEDDING_MODELS: readonly ["pann", "mert", "clap"];
export type EmbeddingModel = (typeof EMBEDDING_MODELS)[number];
export declare const songEmbeddingsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "song_embeddings";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "song_embeddings";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "song_embeddings";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        embedding: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "song_embeddings";
            dataType: "object buffer";
            data: Buffer<ArrayBufferLike>;
            driverParam: Buffer<ArrayBufferLike>;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        model: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "song_embeddings";
            dataType: "string enum";
            data: "clap" | "mert" | "pann";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pann", "mert", "clap"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
export declare const albumsEmbeddingsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "album_embeddings";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "album_embeddings";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "album_embeddings";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        embedding: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "album_embeddings";
            dataType: "object buffer";
            data: Buffer<ArrayBufferLike>;
            driverParam: Buffer<ArrayBufferLike>;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        model: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "album_embeddings";
            dataType: "string enum";
            data: "clap" | "mert" | "pann";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["pann", "mert", "clap"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
/**
 * One row per listen: an append-only event log. Counts and recency fall
 * out of queries over it ("most played", "not played lately"), which is
 * why it is not a play-count column on albums.
 */
export declare const playsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "plays";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "plays";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "plays";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        playedAt: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "plays";
            dataType: "object date";
            data: Date;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
/**
 * Albums marked as loved: state, not events — the unique beetsId makes
 * loving idempotent, and lovedAt remembers the first time.
 */
export declare const lovedAlbumsTable: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "loved_albums";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "loved_albums";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        beetsId: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "loved_albums";
            dataType: "number int53";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
        lovedAt: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: string;
            tableName: "loved_albums";
            dataType: "object date";
            data: Date;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}>;
    };
    dialect: 'sqlite';
}>;
export type Album = typeof albumsTable.$inferSelect;
export type NewAlbum = typeof albumsTable.$inferInsert;
export type Song = typeof songsTable.$inferSelect;
export type NewSong = typeof songsTable.$inferInsert;
export type SongEmbedding = typeof songEmbeddingsTable.$inferSelect;
export type NewSongEmbedding = typeof songEmbeddingsTable.$inferInsert;
export type AlbumEmbedding = typeof albumsEmbeddingsTable.$inferSelect;
export type NewAlbumEmbedding = typeof albumsEmbeddingsTable.$inferInsert;
export type Play = typeof playsTable.$inferSelect;
export type LovedAlbum = typeof lovedAlbumsTable.$inferSelect;
