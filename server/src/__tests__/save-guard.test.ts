// P0 save-guard tests (bun test).
//
// Every test runs against an ISOLATED throwaway SQLite file under the OS
// temp dir — never the real app.db. Each case opens a fresh database,
// seeds exactly the row it needs, invokes the real action handlers with a
// fake Ctx whose db() returns the isolated drizzle instance, and — for
// every failure scenario — reads the raw row back afterwards to prove the
// original record was not touched.
//
// Run: bun test server/src/__tests__/save-guard.test.ts

import { afterEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { eq } from "drizzle-orm";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Ctx } from "@hatch/space-sdk";
import * as schema from "../schema";
import { Actions, SaveCorruptError } from "../actions";
import { initialSave, type SaveData } from "../game";

type Db = BunSQLiteDatabase<typeof schema>;

const DDL = `CREATE TABLE game_save (
  id INTEGER PRIMARY KEY,
  state TEXT NOT NULL,
  updated_at INTEGER NOT NULL
)`;

// Fixed seed timestamp so "row unchanged" can be asserted exactly.
const SEED_UPDATED_AT = new Date(1780000000000);

const openDbs: Array<{ dir: string; sqlite: Database }> = [];

afterEach(() => {
  while (openDbs.length > 0) {
    const entry = openDbs.pop();
    if (!entry) break;
    try {
      entry.sqlite.close();
    } catch {
      // Already closed; cleanup must not fail the test.
    }
    rmSync(entry.dir, { recursive: true, force: true });
  }
});

function openTestDb(): { db: Db; file: string } {
  const dir = mkdtempSync(join(tmpdir(), "pets-save-guard-"));
  const file = join(dir, "test.db");
  const sqlite = new Database(file);
  sqlite.exec(DDL);
  const db = drizzle(sqlite, { schema });
  openDbs.push({ dir, sqlite });
  return { db, file };
}

function makeCtx(db: unknown): Ctx {
  return {
    db: () => db,
    invalidateQueries: () => {},
  } as unknown as Ctx;
}

async function readRaw(db: Db): Promise<{ state: string; updatedAt: number } | undefined> {
  const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
  const row = rows[0];
  if (!row) return undefined;
  return { state: row.state, updatedAt: row.updatedAt.getTime() };
}

async function seedRow(db: Db, state: string): Promise<void> {
  await db
    .insert(schema.gameSave)
    .values({ id: 1, state, updatedAt: SEED_UPDATED_AT });
}

async function seedSave(db: Db, save: SaveData): Promise<void> {
  await seedRow(db, JSON.stringify(save));
}

/** Drive the real adoption flow so the fixture is a genuine save. */
async function adoptCat(ctx: Ctx): Promise<void> {
  for (const task of ["nest", "bowl", "toy"] as const) {
    await Actions.completeAdoptTask.handler(ctx, { task });
  }
  await Actions.adoptPet.handler(ctx, {
    speciesId: "cat-orange",
    name: "年糕",
    message: "你好",
  });
}

describe("P0 save guard", () => {
  test("1) no row: a new player is initialised normally", async () => {
    const { db } = openTestDb();
    const ctx = makeCtx(db);

    const res = await Actions.getState.handler(ctx, {});
    expect(res.state.phase).toBe("onboarding");
    expect(res.state.coins).toBe(0);
    expect(res.state.pet).toBeNull();

    // The fresh save was persisted as a new row.
    const raw = await readRaw(db);
    expect(raw).toBeDefined();
    const parsed = JSON.parse(raw?.state ?? "") as SaveData;
    expect(parsed.phase).toBe("onboarding");
    expect(parsed.coins).toBe(0);
    expect(parsed.pet).toBeNull();
  });

  test("2) valid JSON save: reads normally and keeps its data", async () => {
    const { db } = openTestDb();
    const ctx = makeCtx(db);
    const save = initialSave(Date.now());
    save.coins = 123;
    save.adoptTasks.nest = true;
    await seedSave(db, save);

    const res = await Actions.getState.handler(ctx, {});
    expect(res.state.coins).toBe(123);
    expect(res.state.adoptTasks.nest).toBe(true);

    const raw = await readRaw(db);
    expect(raw).toBeDefined();
    expect((JSON.parse(raw?.state ?? "") as SaveData).coins).toBe(123);
  });

  test("3) malformed JSON: read fails and the raw row is byte-identical", async () => {
    for (const bad of ['{oops not json', '{"coins": 12', ""]) {
      const { db } = openTestDb();
      const ctx = makeCtx(db);
      await seedRow(db, bad);
      const before = await readRaw(db);

      let caught: unknown;
      try {
        await Actions.getState.handler(ctx, {});
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(SaveCorruptError);
      // The error must not leak save content (empty input trivially
      // cannot leak, so only check non-empty inputs).
      if (bad.length > 0) expect((caught as Error).message).not.toContain(bad);

      // The original record must be untouched: same bytes, same timestamp.
      const after = await readRaw(db);
      expect(after).toEqual(before);

      // The same holds on the mutating path: a withSave action must also
      // refuse without writing anything.
      let caught2: unknown;
      try {
        await Actions.completeAdoptTask.handler(ctx, { task: "nest" });
      } catch (e) {
        caught2 = e;
      }
      expect(caught2).toBeInstanceOf(SaveCorruptError);
      expect(await readRaw(db)).toEqual(before);
    }
  });

  test("4) structurally unusable save: refused, original row unchanged", async () => {
    const malformed: Array<[string, string]> = [
      ["JSON array instead of an object", "[]"],
      ["JSON number instead of an object", "42"],
      ["object missing every core field", "{}"],
      [
        "coins with the wrong type",
        JSON.stringify({ ...initialSave(Date.now()), coins: "100" }),
      ],
      [
        "daily with the wrong shape",
        JSON.stringify({ ...initialSave(Date.now()), daily: "today" }),
      ],
      [
        "collection field with the wrong type",
        JSON.stringify({ ...initialSave(Date.now()), finds: "nope" }),
      ],
    ];

    for (const [label, state] of malformed) {
      const { db } = openTestDb();
      const ctx = makeCtx(db);
      await seedRow(db, state);
      const before = await readRaw(db);

      let caught: unknown;
      try {
        await Actions.getState.handler(ctx, {});
      } catch (e) {
        caught = e;
      }
      expect(caught, label).toBeInstanceOf(SaveCorruptError);
      expect(await readRaw(db), label).toEqual(before);
    }

    // A pet whose stats are strings would silently become NaN under
    // settle() arithmetic and then be persisted — it must be refused.
    {
      const { db } = openTestDb();
      const ctx = makeCtx(db);
      await adoptCat(ctx);
      const stored = await readRaw(db);
      const save = JSON.parse(stored?.state ?? "") as unknown as Record<string, unknown>;
      const pet = save["pet"] as Record<string, unknown>;
      pet["hunger"] = "high";
      const tampered = JSON.stringify(save);
      await db.delete(schema.gameSave).where(eq(schema.gameSave.id, 1));
      await seedRow(db, tampered);
      const before = await readRaw(db);

      let caught: unknown;
      try {
        await Actions.getState.handler(ctx, {});
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(SaveCorruptError);
      expect(await readRaw(db)).toEqual(before);
    }
  });

  test("5) database read failure: never treated as 'no save'", async () => {
    const { db } = openTestDb();
    const realCtx = makeCtx(db);
    const save = initialSave(Date.now());
    save.coins = 77;
    await seedSave(db, save);
    const before = await readRaw(db);

    // A db handle whose first read throws, while counting every call so a
    // write attempt (select-then-insert/update inside storeSave) would
    // show up as extra calls.
    const calls = { select: 0, insert: 0, update: 0 };
    const throwingDb = {
      select: () => {
        calls.select += 1;
        return {
          from: () => ({
            where: () => Promise.reject(new Error("simulated DB read failure")),
          }),
        };
      },
      insert: () => {
        calls.insert += 1;
        throw new Error("insert must not run after a failed read");
      },
      update: () => {
        calls.update += 1;
        throw new Error("update must not run after a failed read");
      },
    };
    const failingCtx = makeCtx(throwingDb);

    let caught: unknown;
    try {
      await Actions.getState.handler(failingCtx, {});
    } catch (e) {
      caught = e;
    }
    // The real DB error propagates; it is not converted into a fresh save.
    expect(caught).toBeInstanceOf(Error);
    expect(caught).not.toBeInstanceOf(SaveCorruptError);
    expect((caught as Error).message).toContain("simulated DB read failure");
    // Only the failed read ran; no write was attempted.
    expect(calls.select).toBe(1);
    expect(calls.insert).toBe(0);
    expect(calls.update).toBe(0);
    // The row is untouched (read back through the real handle).
    expect(await readRaw(db)).toEqual(before);

    // The real handle still works afterwards: the save is intact.
    const res = await Actions.getState.handler(realCtx, {});
    expect(res.state.coins).toBe(77);
  });

  test("6) normal play: read-modify-write round-trips are unaffected", async () => {
    const { db } = openTestDb();
    const ctx = makeCtx(db);

    // Fresh start, then the real adoption flow, then a real feed.
    await adoptCat(ctx);
    const fed = await Actions.feed.handler(ctx, { foodId: "kibble" });
    expect(fed.state.pet).not.toBeNull();
    expect(fed.state.pet?.name).toBe("年糕");
    // Kibble has no species preference, so `loved` is false; hunger still
    // rises 70 -> 92 and the feed is counted.
    expect(fed.result.loved).toBe(false);
    expect(fed.result.message.length).toBeGreaterThan(0);
    expect(fed.state.pet?.hunger).toBe(92);

    // Persisted state survives a fresh read: still adopted, still fed.
    const again = await Actions.getState.handler(ctx, {});
    expect(again.state.phase).toBe("home");
    expect(again.state.pet?.name).toBe("年糕");
    expect(again.state.pet?.counts.feeds).toBe(1);

    const raw = await readRaw(db);
    const parsed = JSON.parse(raw?.state ?? "") as SaveData;
    expect(parsed.phase).toBe("home");
    expect(parsed.pet?.counts.feeds).toBe(1);
    expect(parsed.inventory["kibble"]).toBe(2); // adopted with 3, fed 1
  });

  test("7) old-version save: missing newer optional fields still loads", async () => {
    const { db } = openTestDb();
    const ctx = makeCtx(db);
    await adoptCat(ctx);

    // Strip every field documented as "older saves predate this field",
    // plus version and the pet's newer optional fields, to simulate a
    // save written by an earlier version of the game.
    const stored = await readRaw(db);
    const save = JSON.parse(stored?.state ?? "") as Record<string, unknown>;
    for (const key of [
      "version",
      "vet",
      "walkCount",
      "lastWalkAt",
      "lastNailDate",
      "pendingCelebration",
      "lastCelebrationKey",
      "lastSickDate",
      "ferretStash",
      "lastSpecialDate",
      "lastStashDate",
      "pendingHibernation",
      "lastHibernationDate",
      "wish",
      "pendingWishDone",
      "achievementsDone",
      "pendingAchievement",
      "finds",
      "pendingFind",
      "pendingGreeting",
      "lastGreetingKey",
      "storyReady",
      "pendingStageUp",
      "diarySeen",
      "offlineStorySeen",
      "lastDiaryDate",
      "visitorVisits",
      "basket",
      "weekly",
      "weeklyGoalHistory",
      "pendingWeeklyDone",
      "gameDay",
      "pendingMiss",
      "lastMissRewardDate",
      "lastVisitorAt",
      "lastVisitorDate",
    ]) {
      delete save[key];
    }
    const pet = save["pet"] as Record<string, unknown>;
    for (const key of [
      "title",
      "milestones",
      "gameRecords",
      "birthday",
      "sick",
      "bandaidUntil",
      "lastSickEndAt",
    ]) {
      delete pet[key];
    }
    // The outfit predates the "body" slot: drop that too.
    delete (pet["outfit"] as Record<string, unknown>)["body"];

    await db.delete(schema.gameSave).where(eq(schema.gameSave.id, 1));
    await seedRow(db, JSON.stringify(save));

    const res = await Actions.getState.handler(ctx, {});
    expect(res.state.phase).toBe("home");
    expect(res.state.pet?.name).toBe("年糕");
    expect(res.state.pet?.speciesId).toBe("cat-orange");

    // The old save is settled and re-persisted (migration-on-read), with
    // its identity intact — not replaced by a fresh save.
    const raw = await readRaw(db);
    const parsed = JSON.parse(raw?.state ?? "") as SaveData;
    expect(parsed.phase).toBe("home");
    expect(parsed.pet?.name).toBe("年糕");
    expect(parsed.coins).toBe(50); // adoption starter coins, untouched
  });
});
