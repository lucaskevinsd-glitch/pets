// Drizzle schema for 云宠小窝.
//
// The whole game is a single-player, single-pet save. All interlinked game
// state (pet stats, inventory, tasks, album, diary, visitor) lives in one
// versioned JSON document in the `game_save` row (id = 1), mutated
// transactionally by the typed actions in actions.ts. The game logic and
// catalog live in game.ts.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const gameSave = sqliteTable("game_save", {
  id: integer("id").primaryKey(),
  state: text("state").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
