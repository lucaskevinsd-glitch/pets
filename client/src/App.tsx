import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, setFailureNoticeText } from "@hatch/space-sdk/client";
import { ClipboardList, Gamepad2, Home, PawPrint, ShoppingBag } from "lucide-react";
import { api } from "./api";
import { unlockAudio } from "./sound";
import type { GameState } from "./lib";
import { Onboarding } from "./views/Onboarding";
import { HomeView } from "./views/HomeView";
import { PlayView } from "./views/PlayView";
import { TasksView } from "./views/TasksView";
import { ShopView } from "./views/ShopView";
import { ProfileView } from "./views/ProfileView";

setFailureNoticeText((_error, message) => message);

type Tab = "home" | "play" | "tasks" | "shop" | "profile";

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "小窝", icon: Home },
  { id: "play", label: "一起玩", icon: Gamepad2 },
  { id: "tasks", label: "任务", icon: ClipboardList },
  { id: "shop", label: "商店", icon: ShoppingBag },
  { id: "profile", label: "我的宠物", icon: PawPrint },
];

export function App() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("home");
  // True only in the session where the adoption just succeeded: keeps
  // Onboarding mounted past the phase flip to "home" so its one-time
  // welcome screen (with the instant adoption certificate) can show.
  // Starts false on every fresh open, so the welcome never repeats.
  const [welcomePending, setWelcomePending] = useState(false);

  const stateQuery = useQuery({
    queryKey: ["state"],
    queryFn: () => api.getState({}),
  });
  const catalogQuery = useQuery({
    queryKey: ["catalog"],
    queryFn: () => api.getCatalog({}),
  });

  const onState = (s: GameState) => {
    queryClient.setQueryData(["state"], { state: s });
  };

  // The very first real tap anywhere in the app is the gesture that
  // unlocks WebAudio (browsers forbid starting it uninvited): the
  // background music then fades in by itself, unless it was muted.
  useEffect(() => {
    const onFirstTap = () => unlockAudio();
    window.addEventListener("pointerdown", onFirstTap);
    return () => window.removeEventListener("pointerdown", onFirstTap);
  }, []);

  const state = stateQuery.data?.state;
  const catalog = catalogQuery.data;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      {(stateQuery.isPending || catalogQuery.isPending) && (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
          <PawPrint className="wiggle h-12 w-12 text-[var(--accent)]" aria-hidden="true" />
          <p className="font-display mt-3 text-lg text-[var(--text)]">正在打开小窝的门……</p>
          <p className="mt-1 text-sm text-[var(--dim)]">小家伙听见脚步声，已经跑到门口啦</p>
        </div>
      )}

      {(stateQuery.isError || catalogQuery.isError) && (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
          <p className="font-display text-lg text-[var(--text)]">小窝的门卡住了</p>
          <p className="mt-1 max-w-xs text-sm text-[var(--dim)]">网络好像打了个盹。再试一次，它还在里面等你呢。</p>
          <button
            type="button"
            onClick={() => { void stateQuery.refetch(); void catalogQuery.refetch(); }}
            className="mt-4 min-h-11 rounded-full bg-[var(--accent)] px-6 py-2.5 font-display text-white shadow transition active:scale-95"
          >
            再试一次
          </button>
        </div>
      )}

      {state && catalog && (state.phase !== "home" || welcomePending) && (
        <Onboarding
          state={state}
          catalog={catalog}
          onState={onState}
          onAdopted={() => setWelcomePending(true)}
          onEnterHome={() => setWelcomePending(false)}
        />
      )}

      {state && catalog && state.phase === "home" && !welcomePending && state.pet && (
        <>
          <main className="pb-24">
            {tab === "home" && (
              <HomeView
                state={state}
                catalog={catalog}
                onState={onState}
                go={(t) => setTab(t)}
              />
            )}
            {tab === "play" && (
              <PlayView state={state} onState={onState} goHome={() => setTab("home")} />
            )}
            {tab === "tasks" && (
              <TasksView state={state} catalog={catalog} onState={onState} go={(t) => setTab(t)} />
            )}
            {tab === "shop" && (
              <ShopView state={state} catalog={catalog} onState={onState} />
            )}
            {tab === "profile" && (
              <ProfileView state={state} catalog={catalog} onState={onState} />
            )}
          </main>

          <nav
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-safe backdrop-blur"
            aria-label="主导航"
          >
            <div className="mx-auto grid max-w-md grid-cols-5">
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={t.label}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setTab(t.id)}
                    className={`flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 transition ${active ? "text-[var(--accent-strong)]" : "text-[var(--dim)]"}`}
                  >
                    <t.icon className="h-5 w-5" aria-hidden="true" />
                    <span className={`text-[11px] ${active ? "font-bold" : ""}`}>{t.label}</span>
                    {active && <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />}
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
