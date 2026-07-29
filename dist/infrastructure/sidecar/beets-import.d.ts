import { Database } from "sqlite3";
import { SidecarDatabase } from "./database";
export declare function importBeetsInto(beetsDatabasePath: string, sidecar: SidecarDatabase): Promise<{
    albums: number;
    songs: number;
}>;
export declare function openBeetsDatabase(database: string): Database;
export declare function listAlbums(database: Database): Promise<{
    artPath?: string | null | undefined;
    artist: string;
    beetsId: number;
    genre?: string | null | undefined;
    id?: number | undefined;
    title: string;
}[]>;
export declare function listSongs(database: Database): Promise<{
    beetsAlbumId?: number | null | undefined;
    beetsId: number;
    id?: number | undefined;
    lengthSeconds?: number | null | undefined;
    path: string;
    title: string;
}[]>;
