import { useMutation } from "@tanstack/react-query";
import {
ArrowRight, Bath, Bone, Check, ClipboardList, Flag, Gamepad2, Gift, Hand,
Sparkles, UtensilsCrossed, type LucideIcon,
} from "lucide-react";
import { api } from "../api";
import type { Catalog, GameState } from "../lib";
import { CoinBadge, SectionTitle } from "../ui";

const TASK_META: Record<string, { icon: LucideIcon; tint: string; color: string; goTab: "home" | "play"; goLabel: string }> = {
  feed2: { icon: UtensilsCrossed, tint: "#FDEBD7", color: "#DE7E2C", goTab: "home", goLabel: "去喂食" },
  play1: { icon: Gamepad2, tint: "#FDE3EA", color: "#E0526E", goTab: "play", goLabel: "去玩游戏" },
  bath1: { icon: Bath, tint: "#E0F0F7", color: "#4A90B5", goTab: "home", goLabel: "去洗澡" },
  pet5: { icon: Hand, tint: "#FFF0CE", color: "#C98F1B", goTab: "home", goLabel: "去抚摸" },
};

export function TasksView({
  state, catalog, onState, go,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
  go: (tab: "home" | "play") => void;
}) {
  const claimMut = useMutation({
    mutationFn: async (taskId: string) => api.claimTask({ taskId }),
    onSuccess: (r) => onState(r.state),
  });

  const doneCount = catalog.tasks.filter((t) => (state.daily.progress[t.id] ?? 0) >= t.target).length;
  const weeklyDef = state.weekly
    ? catalog.weeklyGoals.find((g) => g.id === state.weekly?.goalId)
    : undefined;

  return (
    <div className="mx-auto max-w-md px-4 pb-6 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display flex items-center gap-2 text-2xl text-[var(--text)]">
          <ClipboardList className="h-6 w-6 text-[var(--peach)]" /> 每日任务
        </h1>
        <CoinBadge coins={state.coins} />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        每天和{state.pet?.name ?? "小家伙"}一起完成这些小事，攒骨头币给它买好吃的。任务每天清晨刷新，不着急，慢慢来。
      </p>

      {/* this week's one gentle goal: a small storyline for the week,
          finished for a memory keepsake — never a countdown, and an
          unfinished one simply makes room for next week's on Monday */}
      {state.weekly && weeklyDef && (
        <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--coin)]/50">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
              <Flag className="h-5 w-5 text-[var(--coin)]" aria-hidden="true" /> 本周小目标 · {weeklyDef.name}
            </p>
            <span className="shrink-0 rounded-full bg-[var(--coin)]/20 px-2 py-0.5 text-[11px] font-bold text-[var(--text)] ring-1 ring-[var(--coin)]/50">
              每周一个
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">
            {weeklyDef.desc.replaceAll("{name}", state.pet?.name ?? "小家伙")}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
              <div className="h-full rounded-full bg-[var(--coin)] transition-all duration-500" style={{ width: `${Math.min(100, (state.weekly.progress / weeklyDef.target) * 100)}%` }} />
            </div>
            <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">{state.weekly.progress} / {weeklyDef.target}</span>
          </div>
          {state.weekly.done ? (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-strong)]">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              完成啦！回忆物品「{weeklyDef.memoryName}」已经收进小发现图鉴的「每周回忆」里，去宠物页翻翻看吧。
            </p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              完成了，就能把回忆物品「{weeklyDef.memoryName}」收进图鉴。慢慢来，一周的时间长着呢；没完成也没关系，下周一会有新的小目标悄悄来。
            </p>
          )}
        </div>
      )}

      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="flex items-baseline justify-between">
          <p className="font-display text-base text-[var(--text)]">今日进度</p>
          <p className="text-sm text-[var(--dim)]">完成 {doneCount} / {catalog.tasks.length}</p>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]">
          <div className="h-full rounded-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${catalog.tasks.length ? (doneCount / catalog.tasks.length) * 100 : 0}%` }} />
        </div>
        <p className="mt-2 text-xs text-[var(--dim)]">
          {doneCount === catalog.tasks.length
            ? "今天的任务全做完啦，你们是最佳搭档！"
            : "点任务卡上的「去完成」，一下就跳到该去的地方。"}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {catalog.tasks.map((t) => {
          const progress = Math.min(t.target, state.daily.progress[t.id] ?? 0);
          const done = progress >= t.target;
          const claimed = state.daily.claimed.includes(t.id);
          const meta = TASK_META[t.id];
          const TaskIcon = meta?.icon ?? ClipboardList;
          return (
            <div key={t.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                    style={{ background: meta?.tint ?? "var(--surface-alt)" }}
                  >
                    <TaskIcon className="h-5 w-5" style={{ color: meta?.color ?? "var(--peach)" }} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base text-[var(--text)]">{t.name}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--dim)]">
                      <Bone className="h-3.5 w-3.5 text-[var(--coin)]" /> 奖励 {t.reward} 骨头币
                    </p>
                  </div>
                </div>
                {claimed ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-2 text-sm font-semibold text-[var(--dim)]">
                    <Check className="h-4 w-4" /> 已领取
                  </span>
                ) : done ? (
                  <button
                    type="button"
                    disabled={claimMut.isPending}
                    onClick={() => claimMut.mutate(t.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50"
                  >
                    <Gift className="h-4 w-4" /> 领取
                  </button>
                ) : (
                  <span className="shrink-0 rounded-full bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--dim)] ring-1 ring-[var(--border)]">
                    {progress}/{t.target}
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                <div className="h-full rounded-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${(progress / t.target) * 100}%` }} />
              </div>
              {!done && meta && (
                <div className="mt-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => go(meta.goTab)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[var(--bg)] px-3.5 py-1.5 text-sm font-semibold text-[var(--accent-strong)] ring-1 ring-[var(--border)] transition active:scale-95"
                  >
                    {meta.goLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-3xl bg-[var(--surface-alt)] p-4 text-center">
        <SectionTitle>今日进度 {doneCount} / {catalog.tasks.length}</SectionTitle>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          {doneCount === catalog.tasks.length
            ? "全都完成啦！你和它都是今日最佳搭档，击掌！"
            : "完不成也没关系，它不会生气——陪着它，就是最好的任务。"}
        </p>
      </div>
    </div>
  );
}
