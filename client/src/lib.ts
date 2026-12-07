import type { ApiResponse } from "./api";
import { api } from "./api";

export type GameState = ApiResponse<typeof api, "getState">["state"];
export type Pet = NonNullable<GameState["pet"]>;
export type Catalog = ApiResponse<typeof api, "getCatalog">;
export type SpeciesInfo = Catalog["species"][number];

export const STAGE_LABEL: Record<Pet["stage"], string> = {
  baby: "幼崽期",
  juvenile: "少年期",
  adult: "成年期",
};

export const STAGE_NEXT: Record<Pet["stage"], string> = {
  baby: "少年期",
  juvenile: "成年期",
  adult: "",
};

export function formatDate(ms: number): string {
  const d = new Date(ms);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()} 年 ${m} 月 ${day} 日`;
}

export function formatDateTime(ms: number): string {
  const d = new Date(ms);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  const hh = `${d.getHours()}`.padStart(2, "0");
  const mm = `${d.getMinutes()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day} ${hh}:${mm}`;
}

/** Day phase from the viewer's local hour, for the room window. */
export type DayPhase = "dawn" | "day" | "dusk" | "night";
export function dayPhase(date = new Date()): DayPhase {
  const h = date.getHours();
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}
