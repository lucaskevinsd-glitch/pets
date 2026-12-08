// Actions for 云宠小窝. Every mutation loads the single save row, runs the
// time settlement (decay / offline report / milestones / diary / visitor),
// applies the change, persists, and returns the full public state so the
// client can render straight from the mutation result.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import {
CARD_LINES, DECOR, DAILY_TASKS, DREAM_LINES, FIND_INTERACT_CHANCE, FOODS, FURBALL_TREASURE, GIFT_TREASURES, LEVEL_XP, LIMITED_TREASURES, RECIPES, SPECIES, SPECIES_VOICES, STOLEN_TREASURES, TALENT_KINDS, TALENTS, TITLES, TREASURES, VACCINES, VISITORS, VISITOR_GIFTS, WALK_EVENTS, WEEKLY_GOALS, WEEKLY_MEMORIES,
achievementStatus, applyRecipe, bedtimeStory, bumpTask, bumpWeekly, checkAchievements, checkupReport, favFeedLine, ferretGameStash, firstTime, fulfillWish, gameCoinReward, grantFurball, grantVisitorGift, initialSave, intimacyGain, intimacyLevel, moveVisitorToBasket, petReactionLine, recordGameMilestones, rollFind, settle, shanghaiDate, speciesKindOf,
stageBathLine, stageFeedLine, stageGameLine, stageOf, stageProgress, uid, wishLabel,
type SaveData,
} from "./game";

// ---------- Public state schema ----------

const outfitSchema = z.object({
  hat: z.string().nullable(), scarf: z.string().nullable(),
  collar: z.string().nullable(), bow: z.string().nullable(),
  body: z.string().nullable(),
});

const petPublicSchema = z.object({
  speciesId: z.string(),
  personality: z.string(),
  name: z.string(),
  adoptedAt: z.number(),
  message: z.string(),
  hunger: z.number(), mood: z.number(), clean: z.number(),
  energy: z.number(), health: z.number(),
  intimacyXp: z.number(),
  intimacyLevel: z.number(),
  nextLevelXp: z.number().nullable(),
  levelProgress: z.number(),
  weightKg: z.number(),
  sleeping: z.boolean(),
  talents: z.array(z.string()),
  outfit: outfitSchema,
  counts: z.object({
    feeds: z.number(), baths: z.number(), pets: z.number(),
    games: z.number(), sleeps: z.number(),
  }),
  title: z.object({ id: z.string(), name: z.string(), reason: z.string() }).nullable(),
  stage: z.enum(["baby", "juvenile", "adult"]),
  stageProgress: z.number(),
  daysTogether: z.number(),
  /** "MM-DD" the owner chose, or null (the adoption month-day rules). */
  birthday: z.string().nullable(),
  /** A small cold in progress and how far its care has got. */
  sick: z.object({ watered: z.boolean(), pilled: z.boolean() }).nullable(),
  /** The post-vaccine band-aid is still on the pet's cheek. */
  bandaid: z.boolean(),
});

const publicStateSchema = z.object({
  phase: z.enum(["onboarding", "adopt", "home"]),
  adoptTasks: z.object({ nest: z.boolean(), bowl: z.boolean(), toy: z.boolean() }),
  coins: z.number(),
  pet: petPublicSchema.nullable(),
  inventory: z.record(z.string(), z.number()),
  ownedDecor: z.array(z.string()),
  placedDecor: z.array(z.string()),
  daily: z.object({
    date: z.string(),
    progress: z.record(z.string(), z.number()),
    claimed: z.array(z.string()),
  }),
  album: z.array(z.object({
    id: z.string(), at: z.number(), title: z.string(), text: z.string(), kind: z.string(),
    frame: z.string().nullable(), pose: z.string().nullable(),
  })),
  diary: z.array(z.object({ id: z.string(), at: z.number(), text: z.string() })),
  visitor: z.object({
    id: z.string(), name: z.string(), speciesId: z.string().nullable(),
    line: z.string(), giftName: z.string(), visits: z.number(),
  }).nullable(),
  basket: z.array(z.object({
    visitorId: z.string(), visitorName: z.string(), giftName: z.string(), at: z.number(),
  })),
  visitorVisits: z.record(z.string(), z.number()),
  offlineReport: z.object({
    minutes: z.number(), stories: z.array(z.string()), summary: z.string(),
  }).nullable(),
  miss: z.string().nullable(),
  finds: z.array(z.object({
    id: z.string(), firstAt: z.number(), count: z.number(),
  })),
  pendingFind: z.object({
    id: z.string(), name: z.string(), isNew: z.boolean(),
  }).nullable(),
  greeting: z.object({
    kind: z.enum(["morning", "day", "dusk", "night"]), line: z.string(),
  }).nullable(),
  storyReady: z.boolean(),
  pendingStageUp: z.object({
    stage: z.enum(["baby", "juvenile", "adult"]), titleName: z.string(),
  }).nullable(),
  weekly: z.object({
    goalId: z.string(), progress: z.number(), done: z.boolean(),
  }).nullable(),
  pendingWeeklyDone: z.string().nullable(),
  /** Pet-hospital book: checkup reports (newest first) and vaccines. */
  vet: z.object({
    checkups: z.array(z.object({
      at: z.number(), weightKg: z.number(), teeth: z.string(), coat: z.string(), note: z.string(),
    })),
    vaccines: z.array(z.object({ id: z.string(), at: z.number() })),
  }),
  walkCount: z.number(),
  /** Ferret secret-nest stash waiting in 失物招领 (item names). */
  ferretStash: z.array(z.object({ itemId: z.string(), name: z.string() })),
  /** A special day (birthday / adoption anniversary) is being celebrated. */
  pendingCelebration: z.object({
    kind: z.enum(["birthday", "anniversary"]),
  }).nullable(),
  /** The land turtle is in a winter hibernation nap (hours it slept). */
  pendingHibernation: z.object({ hours: z.number() }).nullable(),
  /** Today's little wish from the pet （宠物心声）, or null before adoption. */
  wish: z.object({
    kind: z.string(), label: z.string(), done: z.boolean(),
  }).nullable(),
  /** One-shot celebration line for a just-fulfilled wish. */
  pendingWishDone: z.string().nullable(),
  /** The achievement wall: live progress for every achievement. */
  achievements: z.array(z.object({
    id: z.string(), name: z.string(), desc: z.string(),
    current: z.number(), target: z.number(), done: z.boolean(),
  })),
  /** One-shot name of a newly completed achievement to celebrate. */
  pendingAchievement: z.string().nullable(),
});

type PublicState = z.infer<typeof publicStateSchema>;

const stateResponse = z.object({ state: publicStateSchema });

// ---------- Save load / store ----------

/**
 * A stored save that cannot be read back safely (unparseable JSON, or a
 * shape downstream code cannot use). Throwing this aborts the action
 * before any write runs: a corrupt save must never be silently replaced
 * by a fresh one. The message names the reason but never includes save
 * content.
 */
export class SaveCorruptError extends Error {
  constructor(reason: string) {
    super(`存档无法读取（${reason}），已停止本次操作，原始存档未被修改。`);
    this.name = "SaveCorruptError";
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/**
 * Conservative shape check for a parsed save document. Only rejects data
 * that code below cannot safely use — a wrong-typed core field would
 * otherwise be mutated (e.g. arithmetic on a string stat produces NaN)
 * and then persisted by storeSave().
 *
 * Missing optional fields are NOT rejected: old saves predate many of
 * them (vet, finds, wish, ferretStash, …) and every reader tolerates
 * their absence. `version` is not required either.
 */
function assertSaveShape(parsed: unknown): SaveData {
  if (!isPlainObject(parsed)) throw new SaveCorruptError("存档不是对象");
  const s = parsed;

  if (s.phase !== "onboarding" && s.phase !== "adopt" && s.phase !== "home") {
    throw new SaveCorruptError("phase 异常");
  }
  const tasks = s.adoptTasks;
  if (
    !isPlainObject(tasks)
    || typeof tasks.nest !== "boolean"
    || typeof tasks.bowl !== "boolean"
    || typeof tasks.toy !== "boolean"
  ) {
    throw new SaveCorruptError("adoptTasks 异常");
  }
  if (!isFiniteNumber(s.coins)) throw new SaveCorruptError("coins 异常");
  if (!isPlainObject(s.inventory)) throw new SaveCorruptError("inventory 异常");
  if (!Array.isArray(s.ownedDecor) || !Array.isArray(s.placedDecor)) {
    throw new SaveCorruptError("ownedDecor/placedDecor 异常");
  }
  const daily = s.daily;
  if (
    !isPlainObject(daily)
    || typeof daily.date !== "string"
    || !isPlainObject(daily.progress)
    || !Array.isArray(daily.claimed)
  ) {
    throw new SaveCorruptError("daily 异常");
  }
  if (!Array.isArray(s.album) || !Array.isArray(s.diary)) {
    throw new SaveCorruptError("album/diary 异常");
  }
  if (!isFiniteNumber(s.lastSeenAt)) throw new SaveCorruptError("lastSeenAt 异常");

  // A pet is either absent (null / missing key) or a usable object. Its
  // stats are validated because settle() does arithmetic on them — a
  // string stat would silently become NaN and then be persisted.
  if (s.pet !== null && s.pet !== undefined) {
    const p = s.pet;
    if (!isPlainObject(p)) throw new SaveCorruptError("pet 异常");
    if (
      typeof p.speciesId !== "string"
      || typeof p.name !== "string"
      || !isFiniteNumber(p.adoptedAt)
      || typeof p.message !== "string"
    ) {
      throw new SaveCorruptError("pet 基本信息异常");
    }
    for (const key of ["hunger", "mood", "clean", "energy", "health", "intimacyXp", "weightKg"] as const) {
      if (!isFiniteNumber(p[key])) throw new SaveCorruptError(`pet.${key} 异常`);
    }
    if (typeof p.sleeping !== "boolean" || !Array.isArray(p.talents) || !isPlainObject(p.outfit)) {
      throw new SaveCorruptError("pet 状态异常");
    }
    const counts = p.counts;
    if (!isPlainObject(counts)) throw new SaveCorruptError("pet.counts 异常");
    for (const key of ["feeds", "baths", "pets", "games", "sleeps"] as const) {
      if (!isFiniteNumber(counts[key])) throw new SaveCorruptError(`pet.counts.${key} 异常`);
    }
  }

  // Collection fields settle() writes into: absent is fine (old saves),
  // present-but-wrong-type is not safe to use.
  const containers: Array<[string, (v: unknown) => boolean]> = [
    ["finds", isPlainObject],
    ["visitorVisits", isPlainObject],
    ["diarySeen", Array.isArray],
    ["offlineStorySeen", Array.isArray],
    ["weeklyGoalHistory", Array.isArray],
    ["achievementsDone", Array.isArray],
    ["basket", Array.isArray],
    ["ferretStash", Array.isArray],
    ["gameDay", isPlainObject],
    ["vet", isPlainObject],
  ];
  for (const [key, check] of containers) {
    const v = s[key];
    if (v !== undefined && v !== null && !check(v)) {
      throw new SaveCorruptError(`${key} 异常`);
    }
  }

  return parsed as unknown as SaveData;
}

async function loadSave(ctx: Ctx): Promise<SaveData> {
  const db = ctx.db<typeof schema>();
  // A database read failure must never be mistaken for "no save yet":
  // it propagates here, so no caller reaches storeSave() afterwards.
  const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
  const row = rows[0];
  // No row at all means a genuinely new player: only then is a fresh
  // initial save created. A row that exists but cannot be read is an
  // error, never a fresh start.
  if (!row) return initialSave(Date.now());
  let parsed: unknown;
  try {
    parsed = JSON.parse(row.state);
  } catch {
    throw new SaveCorruptError("JSON 解析失败");
  }
  return assertSaveShape(parsed);
}

async function storeSave(ctx: Ctx, save: SaveData): Promise<void> {
  const db = ctx.db<typeof schema>();
  const payload = JSON.stringify(save);
  const existing = await db.select({ id: schema.gameSave.id }).from(schema.gameSave).where(eq(schema.gameSave.id, 1));
  if (existing.length === 0) {
    await db.insert(schema.gameSave).values({ id: 1, state: payload, updatedAt: new Date() });
  } else {
    await db.update(schema.gameSave).set({ state: payload, updatedAt: new Date() }).where(eq(schema.gameSave.id, 1));
  }
}

function toPublic(save: SaveData, now: number): PublicState {
  const pet = save.pet;
  let petPublic: PublicState["pet"] = null;
  if (pet) {
    const level = intimacyLevel(pet.intimacyXp);
    const curBase = LEVEL_XP[level - 1] ?? 0;
    const next = LEVEL_XP[level] ?? null;
    petPublic = {
      speciesId: pet.speciesId,
      personality: SPECIES.find((s) => s.id === pet.speciesId)?.personality ?? "粘人",
      name: pet.name,
      adoptedAt: pet.adoptedAt,
      message: pet.message,
      hunger: Math.round(pet.hunger), mood: Math.round(pet.mood),
      clean: Math.round(pet.clean), energy: Math.round(pet.energy),
      health: Math.round(pet.health),
      intimacyXp: pet.intimacyXp,
      intimacyLevel: level,
      nextLevelXp: next,
      levelProgress: next === null ? 1 : Math.min(1, (pet.intimacyXp - curBase) / (next - curBase)),
      weightKg: Math.round(pet.weightKg * 10) / 10,
      sleeping: pet.sleeping,
      talents: pet.talents,
      // Older saves predate the "body" outfit slot — a missing value
      // reads as "nothing worn on the body".
      outfit: { ...pet.outfit, body: pet.outfit.body ?? null },
      counts: pet.counts,
      title: pet.title
        ? {
            id: pet.title.id,
            name: TITLES.find((t) => t.id === pet.title!.id)?.name ?? "全能小伙伴",
            reason: pet.title.reason,
          }
        : null,
      stage: stageOf(pet.adoptedAt, now, pet.speciesId),
      stageProgress: stageProgress(pet.adoptedAt, now, pet.speciesId),
      daysTogether: Math.floor((now - pet.adoptedAt) / 86400000) + 1,
      birthday: pet.birthday ?? null,
      sick: pet.sick ? { watered: pet.sick.watered, pilled: pet.sick.pilled } : null,
      bandaid: (pet.bandaidUntil ?? 0) > now,
    };
  }
  return {
    phase: save.phase,
    adoptTasks: save.adoptTasks,
    coins: save.coins,
    pet: petPublic,
    inventory: save.inventory,
    ownedDecor: save.ownedDecor,
    placedDecor: save.placedDecor,
    daily: save.daily,
    album: save.album.map((a) => ({ ...a, frame: a.frame ?? null, pose: a.pose ?? null })),
    diary: save.diary,
    visitor: (() => {
      const v = save.visitor;
      if (!v || !("visitorId" in v)) return null;
      const def = VISITORS.find((d) => d.id === v.visitorId);
      if (!def) return null;
      const visits = save.visitorVisits?.[def.id] ?? 0;
      return {
        id: def.id,
        name: def.name,
        speciesId: def.speciesId,
        line: def.lines[visits % def.lines.length] as string,
        giftName: VISITOR_GIFTS.find((g) => g.id === v.giftId)?.name ?? "小礼物",
        visits,
      };
    })(),
    basket: (save.basket ?? []).map((b) => ({
      visitorId: b.visitorId,
      visitorName: VISITORS.find((d) => d.id === b.visitorId)?.name ?? "一位朋友",
      giftName: VISITOR_GIFTS.find((g) => g.id === b.giftId)?.name ?? "小礼物",
      at: b.at,
    })),
    visitorVisits: save.visitorVisits ?? {},
    offlineReport: save.pendingReport,
    miss: save.pendingMiss ?? null,
    finds: Object.entries(save.finds ?? {}).map(([id, f]) => ({ id, firstAt: f.firstAt, count: f.count })),
    pendingFind: save.pendingFind ?? null,
    greeting: save.pendingGreeting ?? null,
    storyReady: save.storyReady === true,
    pendingStageUp: save.pendingStageUp ?? null,
    weekly: save.weekly
      ? { goalId: save.weekly.goalId, progress: save.weekly.progress, done: save.weekly.done }
      : null,
    pendingWeeklyDone: save.pendingWeeklyDone ?? null,
    vet: {
      checkups: save.vet?.checkups ?? [],
      vaccines: save.vet?.vaccines ?? [],
    },
    walkCount: save.walkCount ?? 0,
    ferretStash: (save.ferretStash ?? []).map((s) => ({
      itemId: s.itemId,
      name: STOLEN_TREASURES.find((x) => x.id === s.itemId)?.name ?? "一件小东西",
    })),
    pendingCelebration: save.pendingCelebration ?? null,
    pendingHibernation: save.pendingHibernation
      ? { hours: save.pendingHibernation.hours }
      : null,
    wish: save.wish && pet
      ? { kind: save.wish.kind, label: wishLabel(save.wish, pet), done: save.wish.done }
      : null,
    pendingWishDone: save.pendingWishDone ?? null,
    achievements: achievementStatus(save, now),
    pendingAchievement: save.pendingAchievement ?? null,
  };
}

async function withSave(
  ctx: Ctx,
  mutate: (save: SaveData, now: number) => void,
): Promise<{ state: PublicState }> {
  const now = Date.now();
  const save = await loadSave(ctx);
  settle(save, now);
  mutate(save, now);
  // An action can complete an achievement (the 50th feed, the 5th
  // photo…): check again after the mutation so its celebration rides
  // home in this very response instead of waiting for the next open.
  checkAchievements(save, now);
  await storeSave(ctx, save);
  ctx.invalidateQueries();
  return { state: toPublic(save, now) };
}

function requirePet(save: SaveData) {
  if (!save.pet || save.phase !== "home") throw new Error("还没有领养宠物哦");
  return save.pet;
}

const clamp100 = (v: number) => Math.max(0, Math.min(100, v));

// Little-finds drop attached to interaction results: the pet may present a
// small treasure after being fed, bathed, petted or played with. Pure
// collection — it never changes the interaction's own rewards.
const findResultSchema = z.object({ name: z.string(), isNew: z.boolean() }).nullable();
type FindResult = z.infer<typeof findResultSchema>;

function rollInteractionFind(save: SaveData, now: number): FindResult {
  const found = rollFind(save, now, FIND_INTERACT_CHANCE, Math.random());
  return found ? { name: found.name, isNew: found.isNew } : null;
}

// ---------- Actions ----------

export const Actions = {
  getState: defineAction({
    description: "Loads the full game save, applying elapsed-time settlement (stat decay, offline report, milestones, diary, visitor).",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      const now = Date.now();
      const save = await loadSave(ctx);
      settle(save, now);
      await storeSave(ctx, save);
      return { state: toPublic(save, now) };
    },
  }),

  getCatalog: defineAction({
    description: "Returns the static game catalog: adoptable pets, foods, decor, talents and daily task definitions.",
    request: z.object({}),
    response: z.object({
      species: z.array(z.object({
        id: z.string(), kind: z.string(), breed: z.string(), tempName: z.string(),
        tags: z.array(z.string()), personality: z.string(), favFood: z.string(), intro: z.string(),
        feature: z.string(), mechanic: z.string(),
        voice: z.object({
          daily: z.array(z.string()), happy: z.array(z.string()), sleepy: z.array(z.string()),
          hungry: z.array(z.string()), miss: z.array(z.string()), night: z.array(z.string()), greet: z.string(),
        }).nullable(),
      })),
      foods: z.array(z.object({
        id: z.string(), name: z.string(), price: z.number(), hunger: z.number(),
        mood: z.number(), energy: z.number(), intimacy: z.number(), prefKind: z.string().nullable(), desc: z.string(),
        giftOnly: z.boolean(),
      })),
      decor: z.array(z.object({
        id: z.string(), name: z.string(), price: z.number(), slot: z.string(), desc: z.string(),
        flagship: z.boolean(), notSold: z.boolean(),
      })),
      talents: z.array(z.object({
        id: z.string(), name: z.string(), needLevel: z.number(), desc: z.string(),
        kinds: z.array(z.string()).nullable(),
      })),
      tasks: z.array(z.object({
        id: z.string(), name: z.string(), target: z.number(), reward: z.number(),
      })),
      treasures: z.array(z.object({
        id: z.string(), name: z.string(), icon: z.string(), origin: z.string(),
        limited: z.boolean(),
      })),
      recipes: z.array(z.object({
        id: z.string(), hint: z.string(), findId: z.string(),
      })),
      cardLines: z.array(z.string()),
      dreamLines: z.array(z.string()),
      giftTreasures: z.array(z.object({
        id: z.string(), name: z.string(), icon: z.string(), origin: z.string(),
        keepsake: z.boolean(),
      })),
      visitors: z.array(z.object({
        id: z.string(), name: z.string(), intro: z.string(),
      })),
      weeklyGoals: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), target: z.number(),
        memoryId: z.string(), memoryName: z.string(),
      })),
      weeklyMemories: z.array(z.object({
        id: z.string(), name: z.string(), icon: z.string(), origin: z.string(),
      })),
      vaccines: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(),
      })),
    }),
    async handler() {
      return {
        species: SPECIES.map((s) => ({
          id: s.id, kind: s.kind, breed: s.breed, tempName: s.tempName, tags: s.tags,
          personality: s.personality, favFood: s.favFood, intro: s.intro,
          feature: s.feature ?? "", mechanic: s.mechanic ?? "",
          voice: SPECIES_VOICES[s.id] ?? null,
        })),
        foods: FOODS.map((f) => ({
          id: f.id, name: f.name, price: f.price, hunger: f.hunger, mood: f.mood,
          energy: f.energy, intimacy: f.intimacy ?? 0, prefKind: f.prefKind, desc: f.desc,
          giftOnly: f.giftOnly === true,
        })),
        decor: DECOR.map((d) => ({ id: d.id, name: d.name, price: d.price, slot: d.slot, desc: d.desc, flagship: d.flagship === true, notSold: d.notSold === true })),
        talents: TALENTS.map((t) => ({ id: t.id, name: t.name, needLevel: t.needLevel, desc: t.desc, kinds: TALENT_KINDS[t.id] ?? null })),
        tasks: DAILY_TASKS.map((t) => ({ id: t.id, name: t.name, target: t.target, reward: t.reward })),
        treasures: [
          ...TREASURES.map((t) => ({ id: t.id, name: t.name, icon: t.icon, origin: t.origin, limited: false })),
          { id: FURBALL_TREASURE.id, name: FURBALL_TREASURE.name, icon: FURBALL_TREASURE.icon, origin: FURBALL_TREASURE.origin, limited: false },
          ...LIMITED_TREASURES.map((t) => ({ id: t.id, name: t.name, icon: t.icon, origin: t.origin, limited: true })),
          ...STOLEN_TREASURES.map((t) => ({ id: t.id, name: t.name, icon: t.icon, origin: t.origin, limited: false })),
        ],
        recipes: RECIPES.map((r) => ({ id: r.id, hint: r.hint, findId: r.findId })),
        cardLines: CARD_LINES,
        dreamLines: DREAM_LINES,
        giftTreasures: GIFT_TREASURES.map((t) => ({
          id: t.id, name: t.name, icon: t.icon, origin: t.origin, keepsake: t.keepsake,
        })),
        visitors: VISITORS.map((v) => ({ id: v.id, name: v.name, intro: v.intro })),
        weeklyGoals: WEEKLY_GOALS.map((g) => ({
          id: g.id, name: g.name, desc: g.desc, target: g.target, memoryId: g.memoryId,
          memoryName: WEEKLY_MEMORIES.find((t) => t.id === g.memoryId)?.name ?? "一份小回忆",
        })),
        weeklyMemories: WEEKLY_MEMORIES.map((t) => ({
          id: t.id, name: t.name, icon: t.icon, origin: t.origin,
        })),
        vaccines: VACCINES.map((v) => ({ id: v.id, name: v.name, desc: v.desc })),
      };
    },
  }),

  completeAdoptTask: defineAction({
    description: "Marks one of the three pre-adoption preparation tasks (nest/bowl/toy) as done; finishing all three grants 50 starter coins.",
    request: z.object({ task: z.enum(["nest", "bowl", "toy"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        if (save.phase !== "onboarding") return;
        save.adoptTasks[args.task] = true;
        const all = save.adoptTasks.nest && save.adoptTasks.bowl && save.adoptTasks.toy;
        if (all) {
          save.phase = "adopt";
          save.coins += 50;
        }
      });
    },
  }),

  adoptPet: defineAction({
    description: "Adopts the chosen pet with a custom name and an optional message from the owner; records the adoption date permanently and writes the first album entry.",
    request: z.object({
      speciesId: z.string().min(1).max(40),
      name: z.string().trim().min(1).max(12),
      message: z.string().trim().max(60).default(""),
      // Optional "MM-DD" birthday chosen at adoption; omitted or empty
      // reads as "celebrate on the adoption month-day instead".
      birthday: z.string().regex(/^\d{2}-\d{2}$/).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        if (save.phase !== "adopt") throw new Error("请先完成领养前的准备任务");
        const def = SPECIES.find((s) => s.id === args.speciesId);
        if (!def) throw new Error("这只小可爱不在领养中心里");
        const baseWeight = def.kind === "rabbit" ? 0.8
          : def.kind === "dog" ? 1.6
            : def.kind === "hamster" ? 0.12
              : def.kind === "parrot" ? 0.09
                : def.kind === "duck" ? 0.9
                  : def.kind === "chinchilla" ? 0.55
                    : def.kind === "ferret" ? 0.7
                      : def.kind === "hedgehog" ? 0.35
                        : def.kind === "turtle" ? 1.4
                          : def.kind === "goldfish" ? 0.05
                            : 1.1;
        save.pet = {
          speciesId: def.id,
          name: args.name,
          adoptedAt: now,
          message: args.message,
          birthday: args.birthday ?? null,
          sick: null,
          bandaidUntil: 0,
          lastSickEndAt: 0,
          hunger: 70, mood: 80, clean: 90, energy: 85, health: 95,
          intimacyXp: 0,
          weightKg: baseWeight,
          sleeping: false,
          sleepStartedAt: null,
          talents: [],
          outfit: { hat: null, scarf: null, collar: null, bow: null, body: null },
          counts: { feeds: 0, baths: 0, pets: 0, games: 0, sleeps: 0 },
          title: null,
          firsts: {},
          recordedStage: "baby",
          recordedLevel: 1,
          recordedDays: [],
        };
        save.phase = "home";
        // The adoption diary entry above is today's entry; the rotating
        // diary starts tomorrow.
        save.lastDiaryDate = shanghaiDate(now);
        save.inventory = { kibble: 3, milk: 1 };
        save.diary.unshift({
          id: uid("dia"), at: now,
          text: `今天，我有家了。主人的手心很暖，我决定把一辈子都赖在这里。`,
        });
        save.album.unshift({
          id: uid("alb"), at: now, kind: "adopt",
          title: "领养日 · 我们的第一天",
          text: `${args.name}（${def.breed}）在今天住进了小窝。${args.message ? `主人寄语：「${args.message}」` : "从今天起，互相照顾啦。"}`,
        });
        save.lastDiaryAt = now;
      });
    },
  }),

  renamePet: defineAction({
    description: "Renames the pet. The adoption date never changes.",
    request: z.object({ name: z.string().trim().min(1).max(12) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        const pet = requirePet(save);
        pet.name = args.name;
      });
    },
  }),

  updateMessage: defineAction({
    description: "Updates the owner's message shown on the adoption certificate.",
    request: z.object({ message: z.string().trim().max(60) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        const pet = requirePet(save);
        pet.message = args.message;
      });
    },
  }),

  feed: defineAction({
    description: "Feeds the pet one unit of a food from the backpack; favourite foods of its species give bonus mood and intimacy.",
    request: z.object({ foodId: z.string().min(1).max(40) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ loved: z.boolean(), fav: z.boolean(), message: z.string(), find: findResultSchema }),
    }),
    async handler(ctx, args) {
      let loved = false;
      let fav = false;
      let message = "";
      let find: FindResult = null;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它正在睡觉，等它醒来再喂吧");
        const def = FOODS.find((f) => f.id === args.foodId);
        if (!def) throw new Error("背包里没有这种食物");
        const have = save.inventory[args.foodId] ?? 0;
        if (have <= 0) throw new Error("这种食物吃完啦，去商店补一点吧");
        save.inventory[args.foodId] = have - 1;
        const species = SPECIES.find((s) => s.id === pet.speciesId);
        loved = def.prefKind !== null && species?.kind === def.prefKind;
        // Personality favourite: this pet's own beloved snack. Copy and
        // client celebration only — the numbers below are untouched.
        fav = species !== undefined && species.favFood === def.id;
        pet.hunger = clamp100(pet.hunger + def.hunger);
        pet.mood = clamp100(pet.mood + def.mood + (loved ? 8 : 0));
        pet.energy = clamp100(pet.energy + def.energy);
        pet.intimacyXp += intimacyGain(pet, def.intimacy ?? (loved ? 6 : 4));
        pet.weightKg = Math.min(pet.weightKg + 0.02, 12);
        pet.counts.feeds += 1;
        bumpTask(save, "feed2");
        bumpWeekly(save, "feedKinds", now, def.id);
        firstTime(save, "feed", now, "第一次喂食", `${pet.name} 吃第一口饭的样子，小心翼翼的，然后眼睛一下子亮了。`);
        message = fav && species
          ? favFeedLine(species.personality, def.name, now + pet.counts.feeds * 7)
          : loved
            ? `是${pet.name}最爱的${def.name}！它吃得头也不抬，尾巴摇成了小风扇。`
            : stageFeedLine(stageOf(pet.adoptedAt, now, pet.speciesId), def.name, pet.name, now + pet.counts.feeds * 11);
        fulfillWish(save, now, "food", def.id);
        find = rollInteractionFind(save, now);
      });
      return { state: out.state, result: { loved, fav, message, find } };
    },
  }),

  finishBath: defineAction({
    description: "Completes an interactive bubble bath once the player has scrubbed enough bubbles; restores cleanliness.",
    request: z.object({ bubbles: z.number().int().min(0).max(200) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string(), find: findResultSchema }),
    }),
    async handler(ctx, args) {
      let message = "";
      let find: FindResult = null;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它正在睡觉，先别打扰它洗澡啦");
        if (args.bubbles < 10) throw new Error("泡泡还不够多，再多搓一会儿吧");
        pet.clean = 100;
        pet.mood = clamp100(pet.mood + 6);
        pet.intimacyXp += intimacyGain(pet, 6);
        pet.counts.baths += 1;
        bumpTask(save, "bath1");
        bumpWeekly(save, "bath", now);
        firstTime(save, "bath", now, "第一次洗澡", `${pet.name} 第一次做清洁护理，从一开始的有点紧张，到后来舒服得眯起眼睛，香香软软地完成啦。`);
        message = speciesKindOf(pet) === "chinchilla"
          ? `沙浴完成！${pet.name}在火山灰沙盆里滚得蓬蓬松松——龙猫的毛太密啦，沾水难干容易着凉，沙浴才是它们洗澡的正解。`
          : speciesKindOf(pet) === "hedgehog"
            ? `洗澡完成！${pet.name}在水里完全展开了，小肚皮都露出来啦——这是它最放松、最信任你的样子。`
            : stageBathLine(stageOf(pet.adoptedAt, now, pet.speciesId), pet.name, now + pet.counts.baths * 7);
        fulfillWish(save, now, "bath");
        find = rollInteractionFind(save, now);
      });
      return { state: out.state, result: { message, find } };
    },
  }),

  petPart: defineAction({
    description: "Pets the pet on the head, belly or chin; each spot has a different reaction, belly rubs sometimes trigger a happy roll.",
    request: z.object({ part: z.enum(["head", "belly", "chin"]) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ reaction: z.enum(["purr", "roll", "nuzzle"]), message: z.string(), find: findResultSchema }),
    }),
    async handler(ctx, args) {
      let reaction: "purr" | "roll" | "nuzzle" = "purr";
      let message = "";
      let find: FindResult = null;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("嘘——它睡着了，轻轻看着它就好");
        pet.mood = clamp100(pet.mood + 3);
        pet.intimacyXp += intimacyGain(pet, 1);
        pet.counts.pets += 1;
        bumpTask(save, "pet5");
        bumpWeekly(save, "pet", now);
        firstTime(save, "pet", now, "第一次抚摸", `你的手刚碰到${pet.name}，它就主动把脑袋凑了过来。信任，就是这么开始的。`);
        const seed = (now + pet.counts.pets * 7) % 100;
        if (args.part === "belly" && seed < 40) {
          reaction = "roll";
          pet.mood = clamp100(pet.mood + 4);
        } else if (args.part === "chin") {
          reaction = "nuzzle";
        } else {
          reaction = "purr";
        }
        // The line comes from the zone pool plus this pet's personality
        // lines and its growth stage's lines — same stats and reaction
        // odds as before, its own voice at its own age.
        const personality = SPECIES.find((s) => s.id === pet.speciesId)?.personality ?? "粘人";
        message = petReactionLine(personality, args.part, now + pet.counts.pets * 13, stageOf(pet.adoptedAt, now, pet.speciesId));
        if (speciesKindOf(pet) === "hedgehog" && args.part === "belly" && intimacyLevel(pet.intimacyXp) < 3) {
          reaction = "nuzzle";
          message = `${pet.name}轻轻缩成了刺球——不是不喜欢你，是它还需要一点时间。等亲密度再高些，它会把肚皮翻给你看的。`;
        }
        fulfillWish(save, now, "pet");
        find = rollInteractionFind(save, now);
      });
      return { state: out.state, result: { reaction, message, find } };
    },
  }),

  toggleSleep: defineAction({
    description: "Tucks the pet in to sleep (energy regenerates over time) or wakes it up with a stretch.",
    request: z.object({ sleep: z.boolean() }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (args.sleep) {
          pet.sleeping = true;
          pet.sleepStartedAt = now;
          pet.intimacyXp += 3;
          pet.counts.sleeps += 1;
          bumpWeekly(save, "sleep", now);
          fulfillWish(save, now, "sleep");
          firstTime(save, "sleep", now, "第一次哄睡", `灯关掉的那一刻，${pet.name} 把脑袋埋进小窝，没多久就发出了均匀的小呼噜。`);
        } else {
          pet.sleeping = false;
          pet.sleepStartedAt = null;
          pet.mood = clamp100(pet.mood + 4);
          // Waking up also ends a winter hibernation nap, if that is
          // why the turtle was asleep.
          if (save.pendingHibernation) save.pendingHibernation = null;
        }
      });
    },
  }),

  gameResult: defineAction({
    description: "Settles a finished mini-game: converts the score into bone coins (gently capped at 200 game coins per Shanghai day — play continues past the cap, granting intimacy +2 and no coins) and intimacy, counts it toward daily tasks, and records any game-achievement milestones.",
    request: z.object({
      game: z.enum(["catch", "teaser", "cups", "ball"]),
      score: z.number().int().min(0).max(300),
      // Cups only: how many guesses were wrong (0–3). Used solely for
      // the "flawless run" milestone; other games omit it.
      wrongs: z.number().int().min(0).max(3).optional(),
      // Ball game only: the best catch combo of the run. A long combo
      // earns a small bonus on top of the per-catch coins.
      combo: z.number().int().min(0).max(99).optional(),
    }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({
        coins: z.number(), intimacy: z.number(), capNotice: z.boolean(),
        milestones: z.array(z.string()),
        message: z.string(), find: findResultSchema,
        /** Ferret only: the name of a little thing it spirited into its
         *  secret nest during this game (at most one per day). */
        stashed: z.string().nullable(),
      }),
    }),
    async handler(ctx, args) {
      // Defense in depth: the request schema already restricts `game` to
      // the three known games, but the handler re-checks the whitelist
      // itself, so a direct call with an unknown id is refused before any
      // settlement runs — no coins, no milestones, no stat changes.
      const KNOWN_GAMES: readonly string[] = ["catch", "teaser", "cups", "ball"];
      if (!KNOWN_GAMES.includes(args.game)) {
        throw new Error("这个游戏它还没听说过呢，换一个它熟悉的一起玩吧");
      }
      let coins = 0;
      let intimacy = 5;
      let capNotice = false;
      let milestones: string[] = [];
      let message = "";
      let find: FindResult = null;
      let stashed: string | null = null;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它正在睡觉，等它醒来再一起玩吧");
        let raw = 0;
        if (args.game === "catch") raw = Math.min(40, args.score);
        else if (args.game === "teaser") raw = Math.min(40, args.score * 2);
        else if (args.game === "ball") raw = Math.min(45, args.score + Math.min(10, Math.floor((args.combo ?? 0) / 3)));
        else raw = Math.min(45, args.score * 9);
        const reward = gameCoinReward(save, raw, now);
        coins = reward.coins;
        intimacy = reward.intimacy;
        capNotice = reward.capNotice;
        save.coins += coins;
        pet.mood = clamp100(pet.mood + 10);
        pet.energy = clamp100(pet.energy - 6);
        pet.intimacyXp += intimacy;
        pet.counts.games += 1;
        bumpTask(save, "play1");
        bumpWeekly(save, "gameKinds", now, args.game);
        firstTime(save, "game", now, "第一次一起玩游戏", `和${pet.name} 玩的第一局游戏，它认真得不得了，赢了之后绕着你转了好几圈。`);
        milestones = recordGameMilestones(save, args.game, args.score, args.wrongs ?? null, now);
        fulfillWish(save, now, "play");
        message = stageGameLine(stageOf(pet.adoptedAt, now, pet.speciesId), coins >= 30, pet.name, now + pet.counts.games * 13);
        find = rollInteractionFind(save, now);
        stashed = ferretGameStash(save, now);
      });
      return { state: out.state, result: { coins, intimacy, capNotice, milestones, message, find, stashed } };
    },
  }),

  claimTask: defineAction({
    description: "Claims the bone-coin reward for a completed daily task.",
    request: z.object({ taskId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        requirePet(save);
        const def = DAILY_TASKS.find((t) => t.id === args.taskId);
        if (!def) throw new Error("没有这个任务");
        const progress = save.daily.progress[args.taskId] ?? 0;
        if (progress < def.target) throw new Error("任务还没有完成哦");
        if (save.daily.claimed.includes(args.taskId)) throw new Error("奖励已经领过啦");
        save.daily.claimed.push(args.taskId);
        save.coins += def.reward;
      });
    },
  }),

  buyItem: defineAction({
    description: "Buys a food (goes to the backpack) or a decor/outfit item (goes to owned items) with bone coins.",
    request: z.object({ itemId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        requirePet(save);
        const food = FOODS.find((f) => f.id === args.itemId);
        if (food) {
          if (food.giftOnly) throw new Error("这是朋友串门时送的点心，商店里没有卖哦");
          if (save.coins < food.price) throw new Error("骨头币不够啦，做做任务或玩玩游戏攒一攒吧");
          save.coins -= food.price;
          save.inventory[food.id] = (save.inventory[food.id] ?? 0) + 1;
          return;
        }
        const decor = DECOR.find((d) => d.id === args.itemId);
        if (!decor) throw new Error("商店里没有这件东西");
        if (decor.notSold) throw new Error("这件是特别的日子才会收到的礼物，商店里买不到哦");
        if (save.ownedDecor.includes(decor.id)) throw new Error("已经拥有啦");
        if (save.coins < decor.price) throw new Error("骨头币不够啦，做做任务或玩玩游戏攒一攒吧");
        save.coins -= decor.price;
        save.ownedDecor.push(decor.id);
        if (decor.slot === "furniture") save.placedDecor.push(decor.id);
      });
    },
  }),

  equipOutfit: defineAction({
    description: "Puts an owned outfit item on the pet (or takes the slot's item off with itemId null); the pet visibly wears it.",
    request: z.object({
      slot: z.enum(["hat", "scarf", "collar", "bow", "body"]),
      itemId: z.string().min(1).max(40).nullable(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (args.itemId !== null) {
          const def = DECOR.find((d) => d.id === args.itemId);
          if (!def || def.slot !== args.slot) throw new Error("这件装扮不能戴在这里");
          if (!save.ownedDecor.includes(def.id)) throw new Error("还没有买这件装扮哦");
        }
        pet.outfit[args.slot] = args.itemId;
        if (args.itemId) {
          pet.mood = clamp100(pet.mood + 2);
          bumpWeekly(save, "outfit", now);
        }
      });
    },
  }),

  toggleDecor: defineAction({
    description: "Places an owned furniture item into the room scene or puts it away.",
    request: z.object({ itemId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        requirePet(save);
        const def = DECOR.find((d) => d.id === args.itemId);
        if (!def || def.slot !== "furniture") throw new Error("这不是一件家具");
        if (!save.ownedDecor.includes(def.id)) throw new Error("还没有买这件家具哦");
        if (save.placedDecor.includes(def.id)) {
          save.placedDecor = save.placedDecor.filter((id) => id !== def.id);
        } else {
          save.placedDecor.push(def.id);
        }
      });
    },
  }),

  learnTalent: defineAction({
    description: "Learns a talent once the intimacy level requirement is met; recorded in the album.",
    request: z.object({ talentId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        const def = TALENTS.find((t) => t.id === args.talentId);
        if (!def) throw new Error("没有这个才艺");
        if (pet.talents.includes(def.id)) throw new Error("已经学会啦");
        const allowedKinds = TALENT_KINDS[def.id];
        if (allowedKinds && !allowedKinds.includes(speciesKindOf(pet) as never)) {
          throw new Error("这个才艺是别的小伙伴的专属哦，它有自己的拿手好戏");
        }
        if (intimacyLevel(pet.intimacyXp) < def.needLevel) {
          throw new Error(`亲密度达到 Lv${def.needLevel} 才能学哦`);
        }
        pet.talents.push(def.id);
        pet.intimacyXp += 10;
        pet.mood = clamp100(pet.mood + 8);
        save.album.unshift({
          id: uid("alb"), at: now, kind: "talent",
          title: `学会才艺 · ${def.name}`,
          text: `${pet.name} 学会了「${def.name}」！练了好一会儿，成功的那一下，它自己都惊呆了。`,
        });
      });
    },
  }),

  greetVisitor: defineAction({
    description: "Greets the visiting friend in the room corner and accepts the gift they brought; a friend's third collected visit also brings their one-of-a-kind keepsake.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ gift: z.string(), keepsake: z.string().nullable() }),
    }),
    async handler(ctx) {
      let gift = "";
      let keepsake: string | null = null;
      const out = await withSave(ctx, (save, now) => {
        requirePet(save);
        const visitor = save.visitor;
        if (!visitor || !("visitorId" in visitor)) throw new Error("现在没有小客人哦");
        const r = grantVisitorGift(save, visitor.visitorId, visitor.giftId, now);
        gift = r.message;
        keepsake = r.keepsakeName;
        bumpWeekly(save, "visitor", now);
        save.visitor = null;
      });
      return { state: out.state, result: { gift, keepsake } };
    },
  }),

  deferVisitor: defineAction({
    description: "Lets the visiting friend go for now: their gift is left in the door basket and can be collected on any later open — nothing is missed.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        requirePet(save);
        if (!save.visitor) throw new Error("现在没有小客人哦");
        moveVisitorToBasket(save, now);
      });
    },
  }),

  collectBasket: defineAction({
    description: "Collects every gift visitors left in the door basket, granting each into the backpack or the finds album (with third-visit keepsakes where earned).",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ messages: z.array(z.string()), keepsakes: z.array(z.string()) }),
    }),
    async handler(ctx) {
      const messages: string[] = [];
      const keepsakes: string[] = [];
      const out = await withSave(ctx, (save, now) => {
        requirePet(save);
        const items = save.basket ?? [];
        if (items.length === 0) throw new Error("门口的小篮子是空的哦");
        save.basket = [];
        for (const item of items) {
          const r = grantVisitorGift(save, item.visitorId, item.giftId, now);
          if (r.message) messages.push(r.message);
          if (r.keepsakeName) keepsakes.push(r.keepsakeName);
        }
        bumpWeekly(save, "visitor", now);
      });
      return { state: out.state, result: { messages, keepsakes } };
    },
  }),

  dismissReport: defineAction({
    description: "Dismisses the offline 'while you were away' report after the player has read it.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingReport = null;
      });
    },
  }),

  dismissMiss: defineAction({
    description: "Clears the one-shot 'miss you' reunion bubble line after the client has shown it, so it appears once per long-absence return.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingMiss = null;
      });
    },
  }),

  dismissFind: defineAction({
    description: "Clears the one-shot 'little find' the pet brought back while the owner was away, after the client has presented it.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingFind = null;
      });
    },
  }),

  dismissGreeting: defineAction({
    description: "Clears the one-shot time-of-day greeting after the client has shown it, so it appears once per day-period.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingGreeting = null;
      });
    },
  }),

  tryRecipe: defineAction({
    description: "Tries one favourite recipe pairing (a snack plus a placed furniture piece). On a match it plays the special scene and grants the limited keepsake the first time only; a miss answers with a vague warm hint.",
    request: z.object({ recipeId: z.string().min(1).max(40) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({
        eventTitle: z.string(), line: z.string(),
        anim: z.enum(["feast", "nap", "race"]),
        find: z.object({ name: z.string(), isNew: z.boolean() }),
      }),
    }),
    async handler(ctx, args) {
      let result: { eventTitle: string; line: string; anim: "feast" | "nap" | "race"; findName: string; findIsNew: boolean } | null = null;
      const out = await withSave(ctx, (save, now) => {
        requirePet(save);
        result = applyRecipe(save, args.recipeId, now, Math.random());
      });
      const r = result as unknown as { eventTitle: string; line: string; anim: "feast" | "nap" | "race"; findName: string; findIsNew: boolean };
      return {
        state: out.state,
        result: { eventTitle: r.eventTitle, line: r.line, anim: r.anim, find: { name: r.findName, isNew: r.findIsNew } },
      };
    },
  }),

  noteChase: defineAction({
    description: "Records the pet's first tail-chase (a spontaneous home-screen behaviour) in the '第一次…' memory timeline; a no-op once recorded.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        if (!save.pet || save.phase !== "home") return;
        const pet = save.pet;
        firstTime(save, "chase", now, "第一次追尾巴", `${pet.name} 第一次追着自己的尾巴转圈圈，差一点点就抓到了，晕乎乎地趴下，还忍不住笑。`);
      });
    },
  }),

  noteWindow: defineAction({
    description: "Notes one 'watch the world outside together' moment from the home screen's window button; only counts toward the weekly goal when that goal is active — otherwise it is a quiet no-op.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        if (!save.pet || save.phase !== "home") return;
        bumpWeekly(save, "window", now);
        fulfillWish(save, now, "window");
      });
    },
  }),

  dismissWeeklyDone: defineAction({
    description: "Clears the one-shot weekly-goal completion celebration after the client has shown it.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingWeeklyDone = null;
      });
    },
  }),

  dismissStageUp: defineAction({
    description: "Clears the one-shot 'grew up' celebration (spin, stars, bubble) after the client has played it, so a stage advance is celebrated exactly once, on the day it happens.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingStageUp = null;
      });
    },
  }),

  tellStory: defineAction({
    description: "The pet tells tonight's bedtime story (available once per night after the night greeting); pure warmth, no rewards or costs.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ story: z.string() }),
    }),
    async handler(ctx) {
      let story = "";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (!save.storyReady) throw new Error("今晚的小故事要等夜里再听哦");
        story = bedtimeStory(now, pet.name);
        save.storyReady = false;
        bumpWeekly(save, "story", now);
      });
      return { state: out.state, result: { story } };
    },
  }),

  setBirthday: defineAction({
    description: "Sets (or clears, with null) the pet's birthday as an \"MM-DD\" month-day; celebrations follow it from then on. The adoption date never changes.",
    request: z.object({ birthday: z.string().regex(/^\d{2}-\d{2}$/).nullable() }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        const pet = requirePet(save);
        pet.birthday = args.birthday;
      });
    },
  }),

  vetCheckup: defineAction({
    description: "Takes the pet for its daily health checkup at the pet hospital: writes a warm report card (weight, teeth, coat, a vet's note) into the health book and adds a little intimacy.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({
        weightKg: z.number(), teeth: z.string(), coat: z.string(), note: z.string(),
      }),
    }),
    async handler(ctx) {
      let report = { weightKg: 0, teeth: "", coat: "", note: "" };
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (!save.vet) save.vet = { checkups: [], vaccines: [], lastCheckupDate: null };
        if (save.vet.lastCheckupDate === shanghaiDate(now)) {
          throw new Error("今天已经体检过啦，医生说它棒棒的，明天再来复查吧");
        }
        const r = checkupReport(pet);
        report = { weightKg: Math.round(pet.weightKg * 10) / 10, teeth: r.teeth, coat: r.coat, note: r.note };
        save.vet.checkups.unshift({ at: now, ...report });
        if (save.vet.checkups.length > 12) save.vet.checkups.length = 12;
        save.vet.lastCheckupDate = shanghaiDate(now);
        pet.intimacyXp += 2;
        pet.mood = clamp100(pet.mood + 2);
        firstTime(save, "vet", now, "第一次去宠物医院", `${pet.name} 第一次去体检，紧张得直往你怀里钻，检查完又骄傲地挺起小胸脯：它很健康哦。`);
      });
      return { state: out.state, result: report };
    },
  }),

  vaccinate: defineAction({
    description: "Gives one vaccine from the vaccine book; the pet wears a little band-aid on its cheek for about a day afterwards. Each vaccine can be taken once, ever.",
    request: z.object({ vaccineId: z.string().min(1).max(40) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string() }),
    }),
    async handler(ctx, args) {
      let message = "";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        const def = VACCINES.find((v) => v.id === args.vaccineId);
        if (!def) throw new Error("疫苗本上没有这一针哦");
        if (!save.vet) save.vet = { checkups: [], vaccines: [], lastCheckupDate: null };
        if (save.vet.vaccines.some((v) => v.id === def.id)) throw new Error("这一针已经打过啦，疫苗本上有记录哦");
        save.vet.vaccines.push({ id: def.id, at: now });
        pet.bandaidUntil = now + 24 * 3600000;
        pet.mood = clamp100(pet.mood + 2);
        pet.intimacyXp += 2;
        message = `打完啦！${pet.name}勇敢得只哼了一声，脸蛋上贴了一张小创可贴——是勇敢的勋章，大概会贴一天哦。`;
        save.album.unshift({
          id: uid("alb"), at: now, kind: "vet",
          title: `打疫苗 · ${def.name}`,
          text: `${pet.name} 今天打了「${def.name}」。${def.desc}。它全程乖乖的，创可贴是医生奖励它的勇敢勋章。`,
        });
      });
      return { state: out.state, result: { message } };
    },
  }),

  careSick: defineAction({
    description: "Cares for the pet's small cold: first a cup of warm water, then a tiny pill; after the pill the cold is all better and the pet says thank you. Pure care — a cold never touches any stat.",
    request: z.object({ step: z.enum(["water", "pill"]) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string(), cured: z.boolean() }),
    }),
    async handler(ctx, args) {
      let message = "";
      let cured = false;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        const sick = pet.sick;
        if (!sick) throw new Error("它现在好好的，没有感冒哦");
        if (args.step === "water") {
          if (sick.watered) throw new Error("温水已经喝过啦，接下来喂一颗小药丸吧");
          sick.watered = true;
          pet.mood = clamp100(pet.mood + 3);
          message = `${pet.name}捧着小杯子，一小口一小口把温水喝完了，喉咙舒服多了。再喂一颗小药丸，就能好起来啦。`;
        } else {
          if (!sick.watered) throw new Error("先喂一点温水润润喉咙，再吃药丸吧");
          if (sick.pilled) throw new Error("药丸已经吃过啦，它正在好起来");
          sick.pilled = true;
          pet.sick = null;
          pet.lastSickEndAt = now;
          pet.health = clamp100(pet.health + 6);
          pet.mood = clamp100(pet.mood + 6);
          pet.intimacyXp += 4;
          cured = true;
          message = `药丸配着温水咽下去，没一会儿，${pet.name}的鼻子就不痒啦。它蹭了蹭你的手：谢谢你照顾我，我好起来啦！`;
          firstTime(save, "sick", now, "第一次小感冒", `${pet.name} 有一点小感冒，打了几个小喷嚏。你喂了温水和小药丸，它很快就好起来了——被照顾的感觉，它都记着呢。`);
          save.album.unshift({
            id: uid("alb"), at: now, kind: "vet",
            title: "小感冒康复啦",
            text: `${pet.name} 的小感冒好啦。温水、小药丸，还有你一直在旁边——是最好的药。`,
          });
        }
      });
      return { state: out.state, result: { message, cured } };
    },
  }),

  goWalk: defineAction({
    description: "Takes the pet for a stroll to the little park: fresh air, a friend met on the path, sometimes a small treasure in the grass. Mood and health rise; a gentle two-hour cooldown keeps strolls special.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({
        meet: z.string(), line: z.string(), find: findResultSchema,
      }),
    }),
    async handler(ctx) {
      let meet = "";
      let line = "";
      let find: FindResult = null;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它正在睡觉，散步等它醒来再去吧");
        if (now - (save.lastWalkAt ?? 0) < 2 * 3600000) {
          throw new Error("刚刚才散过步呢，歇一歇、喝口水，过一会儿再去公园吧");
        }
        save.lastWalkAt = now;
        save.walkCount = (save.walkCount ?? 0) + 1;
        pet.mood = clamp100(pet.mood + 12);
        pet.health = clamp100(pet.health + 4);
        pet.energy = Math.max(10, pet.energy - 8);
        pet.intimacyXp += 3;
        const ev = WALK_EVENTS[Math.floor(Math.random() * WALK_EVENTS.length)] as (typeof WALK_EVENTS)[number];
        meet = ev.meet;
        line = ev.line.replaceAll("{name}", pet.name);
        firstTime(save, "walk", now, "第一次出门散步", `第一次带${pet.name}去小公园散步，它一路东看看西闻闻，回家的时候，脚步都是轻快的。`);
        fulfillWish(save, now, "walk");
        bumpWeekly(save, "walk", now);
        find = rollFind(save, now, 0.3, Math.random());
      });
      return { state: out.state, result: { meet, line, find } };
    },
  }),

  brushPet: defineAction({
    description: "Settles a brushing session from the grooming modal: the strokes the player actually brushed become cleanliness and mood, and a thorough session collects one soft fur ball into the finds album.",
    request: z.object({ strokes: z.number().int().min(0).max(120) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string(), furball: z.boolean(), furballIsNew: z.boolean() }),
    }),
    async handler(ctx, args) {
      let message = "";
      let furball = false;
      let furballIsNew = false;
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它睡着啦，梳毛等它醒来再进行吧");
        if (args.strokes < 8) throw new Error("再多梳几下嘛，它正享受呢");
        pet.clean = clamp100(pet.clean + 8);
        pet.mood = clamp100(pet.mood + 4);
        pet.intimacyXp += 1;
        fulfillWish(save, now, "brush");
        bumpWeekly(save, "brush", now);
        firstTime(save, "brush", now, "第一次梳毛", `第一次给${pet.name}梳毛，它从有点紧张到舒服得眯起眼睛，梳下来的毛软软的，攒成了第一个小毛球。`);
        if (args.strokes >= 15) {
          furball = true;
          furballIsNew = grantFurball(save, now);
          message = `梳完啦！${pet.name}的毛顺滑得发亮，梳下来的软毛攒成了一个小毛球，已经收进小发现图鉴啦。`;
        } else {
          message = `梳完啦！${pet.name}舒服得直眯眼，毛也顺了不少。下次梳久一点，还能攒出小毛球哦。`;
        }
      });
      return { state: out.state, result: { message, furball, furballIsNew } };
    },
  }),

  trimNails: defineAction({
    description: "Settles the nail-trimming mini-game from the grooming modal (five little claws, tapped one by one). At most once per Shanghai day — little paws rest between salon days.",
    request: z.object({ claws: z.number().int().min(0).max(5) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string() }),
    }),
    async handler(ctx, args) {
      let message = "";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它睡着啦，剪指甲等它醒来再进行吧");
        if (args.claws < 5) throw new Error("还有小爪子没剪完哦，一只一只来");
        if (save.lastNailDate === shanghaiDate(now)) throw new Error("今天已经剪过指甲啦，小爪子也要休息，明天再来吧");
        save.lastNailDate = shanghaiDate(now);
        pet.mood = clamp100(pet.mood + 3);
        pet.intimacyXp += 2;
        firstTime(save, "nails", now, "第一次剪指甲", `第一次给${pet.name}剪指甲，它把小爪子交给你，虽然有点紧张，但全程都乖乖的——信任满分。`);
        message = `剪完啦！五只小爪子都修得圆圆的，${pet.name}低头看了看，满意地踩了踩奶。`;
      });
      return { state: out.state, result: { message } };
    },
  }),

  celebrate: defineAction({
    description: "Shares the special-day cake with the pet: clears the pending birthday / anniversary celebration, puts the party crown on the pet, and adds a warm burst of mood and intimacy.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string(), kind: z.enum(["birthday", "anniversary"]) }),
    }),
    async handler(ctx) {
      let message = "";
      let kind: "birthday" | "anniversary" = "birthday";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        const pending = save.pendingCelebration;
        if (!pending) throw new Error("今天不是特别的日子哦，蛋糕留到那天再吃吧");
        kind = pending.kind;
        save.pendingCelebration = null;
        if (save.ownedDecor.includes("party-hat")) pet.outfit.hat = "party-hat";
        pet.mood = 100;
        pet.intimacyXp += 6;
        message = kind === "birthday"
          ? `蜡烛吹灭啦！${pet.name}许了一个愿望——它不说，但看它的眼神，愿望里一定有你。生日快乐，小寿星！`
          : `纪念日的蛋糕分你一半！${pet.name}吃得满脸奶油：谢谢你当年的那一次回头，和后来的每一天。`;
        firstTime(save, "celebrate", now, "第一次一起庆祝", `第一次和${pet.name}一起过特别的日子：彩带、蛋糕、小皇冠，还有它许愿时偷偷看你的那一眼。`);
      });
      return { state: out.state, result: { message, kind } };
    },
  }),


  specialInteract: defineAction({
    description: "The species-unique interaction: duck swimming, turtle sunbathing, goldfish tank-tap / water change, chinchilla high-jump greeting, ferret anywhere-nap. Effects differ by species; a gentle daily bonus keeps it special.",
    request: z.object({ kind: z.enum(["swim", "sunbathe", "tank", "waterchange", "sandbath"]) }),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string(), title: z.string() }),
    }),
    async handler(ctx, args) {
      let message = "";
      let title = "";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (pet.sleeping) throw new Error("它正在睡觉，这个小互动等它醒来再玩吧");
        const kind = speciesKindOf(pet);
        const today = shanghaiDate(now);
        const dailyBonus = save.lastSpecialDate !== today;
        if (args.kind === "swim") {
          if (kind !== "duck") throw new Error("游泳是柯尔鸭雪球的专属小游戏哦");
          title = "游泳时间";
          pet.mood = clamp100(pet.mood + 14);
          pet.clean = clamp100(pet.clean + 4);
          pet.energy = clamp100(pet.energy - 4);
          if (dailyBonus) pet.intimacyXp += intimacyGain(pet, 3);
          message = `${pet.name}扑通跳进小水盆，脚蹼划得飞快，扑腾出一串亮晶晶的水花——嘎嘎！它游到你面前，又骄傲地游回去，快乐满格。`;
          firstTime(save, "swim", now, "第一次游泳", `第一次看${pet.name}游泳，它扑腾得认真又快乐，水花溅了你一脸，你们都笑了。`);
        } else if (args.kind === "sunbathe") {
          if (kind !== "turtle") throw new Error("晒太阳是陆龟慢慢的专属时光哦");
          title = "晒太阳";
          pet.mood = clamp100(pet.mood + 10);
          pet.health = clamp100(pet.health + 6);
          if (dailyBonus) pet.intimacyXp += intimacyGain(pet, 2);
          const winter = [12, 1, 2].includes(Number(today.slice(5, 7)));
          message = winter
            ? `${pet.name}在冬天的太阳底下摊成一张小饼，晒得昏昏欲睡——冬眠的念头冒了个头，又被这口暖阳按了回去。`
            : `${pet.name}趴在窗台最暖的那块光里，四肢摊开晒背，壳都晒得暖暖的。它眯着眼说：日子，就该这么慢慢过。`;
          firstTime(save, "sunbathe", now, "第一次晒太阳", `第一次陪${pet.name}晒太阳，它摊开四肢融化在阳光里，你忽然懂了什么叫岁月静好。`);
        } else if (args.kind === "tank") {
          if (kind !== "goldfish") throw new Error("轻敲鱼缸是金鱼红豆的专属打招呼方式哦");
          title = "轻敲鱼缸";
          pet.mood = clamp100(pet.mood + 8);
          if (dailyBonus) pet.intimacyXp += intimacyGain(pet, 2);
          message = `你轻轻敲了敲鱼缸，${pet.name}立刻游了过来，隔着玻璃碰了碰你的指尖，还吐了一串泡泡圈：它一直在等你看它。`;
          firstTime(save, "tank", now, "第一次敲鱼缸", `第一次轻敲鱼缸，${pet.name}游过来碰了碰你的指尖——玻璃两边，心意相通。`);
        } else if (args.kind === "waterchange") {
          if (kind !== "goldfish") throw new Error("换水是金鱼红豆的专属照护哦");
          title = "换好水啦";
          pet.clean = 100;
          pet.health = clamp100(pet.health + 4);
          pet.mood = clamp100(pet.mood + 6);
          if (dailyBonus) pet.intimacyXp += intimacyGain(pet, 2);
          message = `新水换好啦，清清亮亮。${pet.name}在新水里畅快地游了两圈，鳞片闪闪发亮，像把整个春天都穿在了身上。`;
          firstTime(save, "waterchange", now, "第一次换水", `第一次给${pet.name}换水，它在新水里游得欢快，你忽然觉得，照护就是这样具体而温柔。`);
        } else {
          if (kind !== "chinchilla") throw new Error("沙浴是龙猫灰灰的专属清洁方式哦");
          title = "沙浴时间";
          pet.clean = 100;
          pet.mood = clamp100(pet.mood + 10);
          if (dailyBonus) pet.intimacyXp += intimacyGain(pet, 3);
          message = `${pet.name}跳进火山灰沙盆，滚了一圈又一圈，出来时蓬松得像一朵灰云朵。科普时间：龙猫的毛发太密，沾水很难干、容易着凉，所以它们一辈子都用沙浴洗澡哦。`;
          firstTime(save, "sandbath", now, "第一次沙浴", `第一次看${pet.name}沙浴，它在沙盆里滚得忘我——原来洗澡可以不用水，世界真奇妙。`);
        }
        if (dailyBonus) save.lastSpecialDate = today;
        fulfillWish(save, now, "special");
      });
      return { state: out.state, result: { message, title } };
    },
  }),

  collectStash: defineAction({
    description: "Opens the ferret secret nest (失物招领): every spirited-away little thing is recovered into the finds album, first finds with their own keepsake entries.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ messages: z.array(z.string()), foundNames: z.array(z.string()) }),
    }),
    async handler(ctx) {
      const messages: string[] = [];
      const foundNames: string[] = [];
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        const stash = save.ferretStash ?? [];
        if (stash.length === 0) throw new Error("秘密小窝现在是空的——它还没来得及藏新宝贝");
        save.ferretStash = [];
        if (!save.finds) save.finds = {};
        for (const item of stash) {
          const def = STOLEN_TREASURES.find((x) => x.id === item.itemId);
          if (!def) continue;
          foundNames.push(def.name);
          if (save.finds[def.id]) {
            save.finds[def.id]!.count += 1;
            messages.push(`又找回一件${def.name}，它藏东西的品味很稳定。`);
          } else {
            save.finds[def.id] = { firstAt: now, count: 1 };
            save.album.unshift({
              id: `alb-${now}-${def.id}`, at: now, kind: "find",
              title: `失物招领 · ${def.name}`,
              text: `${pet.name}把${def.name}郑重地（假装不情愿地）交了出来。${def.origin.replaceAll("{name}", pet.name)}`,
            });
            messages.push(`在秘密小窝里找到了${def.name}，已经收进小发现图鉴啦！`);
          }
        }
        pet.mood = clamp100(pet.mood + 6);
        firstTime(save, "stash", now, "第一次失物招领", `第一次打开${pet.name}的秘密小窝，里面藏着它的小小宝藏——原来想念，也会被它叼回家藏起来。`);
      });
      return { state: out.state, result: { messages, foundNames } };
    },
  }),

  wakeHibernation: defineAction({
    description: "Gently wakes the land turtle from its winter hibernation nap: clears the hibernation card, wakes the pet fully rested, and suggests a sunbathing session.",
    request: z.object({}),
    response: z.object({
      state: publicStateSchema,
      result: z.object({ message: z.string() }),
    }),
    async handler(ctx) {
      let message = "";
      const out = await withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        if (!save.pendingHibernation) throw new Error("它没有在冬眠哦，只是普通地待着呢");
        save.pendingHibernation = null;
        pet.sleeping = false;
        pet.sleepStartedAt = null;
        pet.mood = clamp100(pet.mood + 6);
        message = `${pet.name}慢慢睁开眼睛，伸了个长长的懒腰：这一觉睡得又深又暖。它慢悠悠爬到窗台边——冬眠醒来第一件事，当然是晒晒太阳啦。`;
        firstTime(save, "hibernation", now, "第一次冬眠小憩", `第一次发现${pet.name}在冬天睡了个长长的冬眠觉，醒来时慢悠悠的，眼睛里全是安稳。`);
      });
      return { state: out.state, result: { message } };
    },
  }),

  savePhoto: defineAction({
    description: "Saves a photo-booth snapshot into the album's 相册 section: the frame and pose the player chose, plus the line written under the photo. The PNG itself is drawn and downloaded on the client; this records the keepsake.",
    request: z.object({
      frame: z.enum(["peach", "star", "garden"]),
      pose: z.enum(["happy", "love", "surprised"]),
      line: z.string().trim().min(1).max(60),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<{ state: PublicState }> {
      return withSave(ctx, (save, now) => {
        const pet = requirePet(save);
        save.album.unshift({
          id: uid("alb"), at: now, kind: "photo",
          title: `给${pet.name}拍的照片`,
          text: args.line,
          frame: args.frame, pose: args.pose,
        });
        firstTime(save, "photo", now, "第一次拍照", `第一次给${pet.name}拍照，它对着镜头摆了个最拿手的姿势——咔嚓！这一刻，被好好地留下来了。`);
      });
    },
  }),

  dismissWishDone: defineAction({
    description: "Clears the one-shot wish-fulfilled celebration after the client has shown it.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingWishDone = null;
      });
    },
  }),

  dismissAchievement: defineAction({
    description: "Clears the one-shot achievement celebration after the client has shown it.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      return withSave(ctx, (save) => {
        save.pendingAchievement = null;
      });
    },
  }),

  // Hidden maintenance action (no client UI entry point): wipes the save
  // back to the exact fresh-install state defined by initialSave(), used
  // to restore a save polluted by regression testing. Guarded: the caller
  // must pass the exact confirmation phrase confirm: "RESET_MY_SAVE" —
  // a call without it (or with any other value) fails request validation
  // and the save is left completely untouched.
  resetSave: defineAction({
    description: "Resets the game save to the exact fresh-install initial state (onboarding phase, no pet, zero coins, empty album/diary/inventory). Requires the explicit confirmation phrase confirm: \"RESET_MY_SAVE\"; calls without it are rejected and change nothing.",
    request: z.object({ confirm: z.literal("RESET_MY_SAVE") }),
    response: stateResponse,
    async handler(ctx): Promise<{ state: PublicState }> {
      const now = Date.now();
      const save = initialSave(now);
      await storeSave(ctx, save);
      return { state: toPublic(save, now) };
    },
  }),
} satisfies ActionsModule;
