import { describe, expect, it } from "vitest";
import {
  artistNovelty,
  artistRarity,
  composePickers,
  genreNovelty,
  type PickContext,
} from "../../src/application/picker";
import type { SimilarAlbum } from "../../src/application/recommend-albums";
import type { Album } from "../../src/infrastructure/sidecar/schema";

const album = (beetsId: number, artist: string, title: string, genre: string | null = null): Album => ({
  id: beetsId,
  beetsId,
  artist,
  title,
  artPath: null,
  genre,
});

const ranked: SimilarAlbum[] = [
  { album: album(1, "Known", "Best Match"), similarity: 0.9 },
  { album: album(2, "Fresh", "Close Second"), similarity: 0.85 },
  { album: album(3, "Known", "Third"), similarity: 0.8 },
  { album: album(4, "Newcomer", "Fourth"), similarity: 0.7 },
];

const context: PickContext = {
  liked: [album(10, "Known", "The Album I Liked")],
  disliked: [album(11, "Newcomer", "The Album I Disliked")],
  played: [],
  skipped: [],
};

describe("artistNovelty", () => {
  it("interleaves new artists ahead on a sufficient bonus", () => {
    const picked = artistNovelty(0.1)(ranked, context);
    // Fresh: 0.85 + 0.1 = 0.95 overtakes Known's 0.9. Newcomer: 0.7 + 0.1
    // exactly ties Third's 0.8, and a tie keeps the original order.
    expect(picked.map(({ album }) => album.title)).toEqual(["Close Second", "Best Match", "Third", "Fourth"]);
  });

  it("never reorders within the new-artist or known-artist groups", () => {
    const picked = artistNovelty(10)(ranked, context);
    const newcomers = picked.filter(({ album }) => album.artist !== "Known");
    const known = picked.filter(({ album }) => album.artist === "Known");
    expect(newcomers.map(({ album }) => album.title)).toEqual(["Close Second", "Fourth"]);
    expect(known.map(({ album }) => album.title)).toEqual(["Best Match", "Third"]);
  });

  it("treats disliked artists as new: only likes make an artist known", () => {
    // Newcomer appears in the dislikes, yet still gets the bonus.
    const picked = artistNovelty(0.15)(ranked, context);
    const fourth = picked.findIndex(({ album }) => album.title === "Fourth");
    const third = picked.findIndex(({ album }) => album.title === "Third");
    expect(fourth).toBeLessThan(third);
  });

  it("changes nothing at bonus 0", () => {
    expect(artistNovelty(0)(ranked, context)).toEqual([...ranked]);
  });

  it("writes its boost into the returned similarities", () => {
    const [first] = artistNovelty(0.1)(ranked, context);
    // Fresh's 0.85 plus the bonus — the verdict travels with the entry.
    expect(first.similarity).toBeCloseTo(0.95);
  });
});

describe("artistRarity", () => {
  const historyContext: PickContext = {
    liked: [],
    disliked: [],
    played: [album(10, "Common", "Played Once"), album(11, "COMMON", "Played Twice"), album(12, "Rare", "Only Play")],
    skipped: [album(13, "Common", "Skipped Once")],
  };
  const candidates: SimilarAlbum[] = [
    { album: album(1, "Common", "Common Candidate"), similarity: 0.8 },
    { album: album(2, "Rare", "Rare Candidate"), similarity: 0.79 },
    { album: album(3, "Unseen", "Unseen Candidate"), similarity: 0.75 },
  ];

  it("boosts artists with fewer plays and skips more, and unseen artists most", () => {
    const picked = artistRarity(0.2)(candidates, historyContext);

    expect(picked.map(({ album }) => album.title)).toEqual(["Unseen Candidate", "Rare Candidate", "Common Candidate"]);
  });

  it("counts played and skipped albums case-insensitively", () => {
    const picked = artistRarity(1)(candidates, historyContext);
    const common = picked.find(({ album }) => album.artist === "Common");

    expect(common?.similarity).toBeCloseTo(0.8 + 1 / (1 + Math.log1p(3)));
  });

  it("changes nothing at bonus 0", () => {
    expect(artistRarity(0)(candidates, historyContext)).toEqual(candidates);
  });
});

describe("genreNovelty", () => {
  const genreContext: PickContext = {
    // Two rock albums and one jazz album liked: rock is common, jazz rare.
    liked: [album(10, "A", "R1", "rock"), album(11, "B", "R2", "rock"), album(12, "C", "J1", "jazz")],
    disliked: [],
    played: [],
    skipped: [],
  };
  const candidates: SimilarAlbum[] = [
    { album: album(1, "X", "Rock Candidate", "rock"), similarity: 0.8 },
    { album: album(2, "Y", "Jazz Candidate", "jazz"), similarity: 0.79 },
    { album: album(3, "Z", "Pop Candidate", "pop"), similarity: 0.75 },
  ];

  it("boosts rarely-liked genres more, unseen ones most", () => {
    // Weights: pop (unseen) 1.0 > jazz (1 like) ≈ 0.59 > rock (2 likes) ≈ 0.48.
    const picked = genreNovelty(0.2)(candidates, genreContext);
    expect(picked.map(({ album }) => album.title)).toEqual(["Pop Candidate", "Jazz Candidate", "Rock Candidate"]);
  });

  it("leaves the order alone when the bonus is too small to matter", () => {
    const picked = genreNovelty(0.01)(candidates, genreContext);
    expect(picked.map(({ album }) => album.title)).toEqual(["Rock Candidate", "Jazz Candidate", "Pop Candidate"]);
  });
});

describe("composePickers", () => {
  it("accumulates the boosts of every picker in the chain", () => {
    const context: PickContext = {
      liked: [album(10, "Known", "L1", "rock"), album(11, "Known", "L2", "rock")],
      disliked: [],
      played: [],
      skipped: [],
    };
    const candidates: SimilarAlbum[] = [
      { album: album(1, "Known", "Old Favorite", "rock"), similarity: 0.8 },
      { album: album(2, "Fresh", "New Artist", "rock"), similarity: 0.78 },
      { album: album(3, "Known", "New Genre", "jazz"), similarity: 0.78 },
    ];

    const picked = composePickers(artistNovelty(0.05), genreNovelty(0.1))(candidates, context);
    // New Genre wins on the genre bonus alone, New Artist beats Old
    // Favorite only because the artist bonus SURVIVED the genre picker —
    // this is the assertion that catches boost evaporation.
    expect(picked.map(({ album }) => album.title)).toEqual(["New Genre", "New Artist", "Old Favorite"]);
  });

  it("is the identity when given no pickers", () => {
    const context: PickContext = { liked: [], disliked: [], played: [], skipped: [] };
    const candidates: SimilarAlbum[] = [{ album: album(1, "A", "Only"), similarity: 0.5 }];
    expect(composePickers()(candidates, context)).toEqual(candidates);
  });
});
