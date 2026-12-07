import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
Apple, Armchair, Backpack, Bone, CakeSlice, Carrot, Check, Cookie, CookingPot, Croissant, CupSoda, Dessert, Drumstick, Fish, FishSymbol, Milk, Shirt, Soup, Sparkles, Wheat,
type LucideIcon,
} from "lucide-react";
import { api } from "../api";
import type { Catalog, GameState } from "../lib";
import { FurnitureArt, PetSvg } from "../PetSvg";
import { CoinBadge, ParticleBurst } from "../ui";

const FOOD_ICONS: Record<string, LucideIcon> = {
  kibble: Wheat, can: Soup, fish: Fish, carrot: Carrot, biscuit: Bone, milk: Milk,
  "pumpkin-porridge": CookingPot, "carrot-sticks": Carrot, "blueberry-yogurt": CupSoda,
  "chicken-meatballs": Drumstick, salmon: FishSymbol, "honey-cake": CakeSlice,
  "strawberry-cookie": Cookie, "honey-bun": Croissant, "apple-slices": Apple, "honey-jar": Dessert,
};

const SLOT_LABEL: Record<string, string> = {
  hat: "帽子", scarf: "围巾", collar: "项圈", bow: "蝴蝶结", body: "身上", furniture: "家具",
};

type OutfitSlot = "hat" | "scarf" | "collar" | "bow" | "body";

type Tab = "food" | "outfit" | "furniture" | "bag";

export function ShopView({
  state, catalog, onState,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
}) {
  const pet = state.pet;
  const [tab, setTab] = useState<Tab>("food");
  const [notice, setNotice] = useState("");
  // One-shot celebration for a flagship piece finally coming home:
  // the bought item's catalog entry, plus a key to replay the burst.
  const [celebrate, setCelebrate] = useState<Catalog["decor"][number] | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const buyMut = useMutation({
    mutationFn: async (itemId: string) => api.buyItem({ itemId }),
    onSuccess: (r, itemId) => {
      onState(r.state);
      const def = catalog.decor.find((d) => d.id === itemId);
      if (def?.flagship) {
        setCelebrate(def);
        setCelebrateKey(Date.now());
      } else {
        setNotice("买好啦！");
        setTimeout(() => setNotice(""), 2000);
      }
    },
    onError: (e) => { setNotice((e as Error).message); setTimeout(() => setNotice(""), 3000); },
  });
  const equipMut = useMutation({
    mutationFn: async (args: { slot: OutfitSlot; itemId: string | null }) => api.equipOutfit(args),
    onSuccess: (r) => onState(r.state),
    onError: (e) => { setNotice((e as Error).message); setTimeout(() => setNotice(""), 3000); },
  });
  const decorMut = useMutation({
    mutationFn: async (itemId: string) => api.toggleDecor({ itemId }),
    onSuccess: (r) => onState(r.state),
    onError: (e) => { setNotice((e as Error).message); setTimeout(() => setNotice(""), 3000); },
  });

  const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: "food", label: "食物", icon: Soup },
    { id: "outfit", label: "装扮", icon: Shirt },
    { id: "furniture", label: "家具", icon: Armchair },
    { id: "bag", label: "背包", icon: Backpack },
  ];

  return (
    <div className="mx-auto max-w-md px-4 pb-6 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-[var(--text)]">小窝商店</h1>
        <CoinBadge coins={state.coins} />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">用骨头币给{pet?.name ?? "小家伙"}添置好吃的、好看的，和一个更像家的家。</p>

      <div className="mt-3 grid grid-cols-4 gap-1 rounded-full bg-[var(--surface)] p-1 shadow-sm ring-1 ring-[var(--border)]" role="tablist" aria-label="商店分类">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`flex min-h-10 items-center justify-center gap-1 rounded-full py-2 text-sm font-semibold transition ${tab === t.id ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}>
            <t.icon className="h-4 w-4" aria-hidden="true" /> {t.label}
          </button>
        ))}
      </div>

      {notice && <p className="fade-up mt-3 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-center text-sm text-[var(--text)]" role="status">{notice}</p>}

      {tab === "food" && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {catalog.foods.filter((f) => !f.giftOnly).map((f) => {
            const Icon = FOOD_ICONS[f.id] ?? Soup;
            const have = state.inventory[f.id] ?? 0;
            return (
              <div key={f.id} className="rounded-3xl bg-[var(--surface)] p-3.5 shadow-sm ring-1 ring-[var(--border)]">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-alt)]">
                    <Icon className="h-6 w-6 text-[var(--peach)]" aria-hidden="true" />
                  </span>
                  {have > 0 && <span className="rounded-full bg-[var(--bg)] px-2 py-0.5 text-xs text-[var(--dim)] ring-1 ring-[var(--border)]">背包 ×{have}</span>}
                </div>
                <p className="font-display mt-2 text-base text-[var(--text)]">{f.name}</p>
                <p className="mt-0.5 min-h-8 text-xs leading-relaxed text-[var(--dim)]">{f.desc}</p>
                <p className="mt-1 text-xs text-[var(--dim)]">饱食 +{f.hunger} · 心情 +{f.mood}{f.energy > 0 ? ` · 精力 +${f.energy}` : ""}{f.intimacy > 0 ? ` · 亲密度 +${f.intimacy}` : ""}</p>
                <button type="button" disabled={buyMut.isPending || state.coins < f.price}
                  onClick={() => buyMut.mutate(f.id)}
                  className="mt-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-full bg-[var(--accent)] py-2 text-sm font-bold text-white transition active:scale-95 disabled:opacity-45">
                  <Bone className="h-4 w-4" /> {f.price}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "outfit" && pet && (
        <div className="mt-4">
          <div className="rounded-3xl bg-[var(--surface)] p-3 shadow-sm ring-1 ring-[var(--border)]">
            <div className="mx-auto w-36">
              <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} bandaid={pet.bandaid} />
            </div>
            <p className="pb-1 text-center text-sm text-[var(--dim)]">试穿镜：买下的装扮会真的戴在{pet.name}身上</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {catalog.decor.filter((d) => d.slot !== "furniture").map((d) => {
              const owned = state.ownedDecor.includes(d.id);
              const worn = pet.outfit[d.slot as OutfitSlot] === d.id;
              return (
                <div key={d.id} className="rounded-3xl bg-[var(--surface)] p-3.5 shadow-sm ring-1 ring-[var(--border)]">
                  <p className="text-xs text-[var(--peach)]">{SLOT_LABEL[d.slot]}</p>
                  <p className="font-display mt-0.5 text-base text-[var(--text)]">{d.name}</p>
                  <p className="mt-0.5 min-h-8 text-xs leading-relaxed text-[var(--dim)]">{d.desc}</p>
                  {d.notSold && !owned ? (
                    <p className="mt-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-full bg-[var(--coin)]/20 px-2 py-2 text-center text-xs font-bold text-[var(--text)] ring-1 ring-[var(--coin)]/60">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--coin)]" aria-hidden="true" /> 特别的日子限定 · 不是买来的
                    </p>
                  ) : worn ? (
                    <button type="button" onClick={() => equipMut.mutate({ slot: d.slot as OutfitSlot, itemId: null })}
                      className="mt-2 min-h-10 w-full rounded-full bg-[var(--surface-alt)] py-2 text-sm font-bold text-[var(--text)] transition active:scale-95">
                      脱下来
                    </button>
                  ) : owned ? (
                    <button type="button" onClick={() => equipMut.mutate({ slot: d.slot as OutfitSlot, itemId: d.id })}
                      className="mt-2 min-h-10 w-full rounded-full bg-[var(--sage)] py-2 text-sm font-bold text-white transition active:scale-95">
                      穿上它
                    </button>
                  ) : (
                    <button type="button" disabled={buyMut.isPending || state.coins < d.price} onClick={() => buyMut.mutate(d.id)}
                      className="mt-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-full bg-[var(--accent)] py-2 text-sm font-bold text-white transition active:scale-95 disabled:opacity-45">
                      <Bone className="h-4 w-4" /> {d.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "furniture" && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {catalog.decor.filter((d) => d.slot === "furniture").map((d) => {
            const owned = state.ownedDecor.includes(d.id);
            const placedNow = state.placedDecor.includes(d.id);
            return (
              <div key={d.id} className={`rounded-3xl bg-[var(--surface)] p-3.5 shadow-sm ring-1 ${d.flagship ? "ring-[var(--coin)]" : "ring-[var(--border)]"}`}>
                <div className="mx-auto h-16 w-24"><FurnitureArt id={d.id} /></div>
                {d.flagship && (
                  <p className="mx-auto mt-1 flex w-fit items-center gap-1 rounded-full bg-[var(--coin)] px-2 py-0.5 text-[11px] font-bold text-[#5b4636]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" /> 长期目标 · 慢慢攒
                  </p>
                )}
                <p className="font-display mt-1 text-center text-base text-[var(--text)]">{d.name}</p>
                <p className="mt-0.5 min-h-8 text-center text-xs leading-relaxed text-[var(--dim)]">{d.desc}</p>
                {owned ? (
                  <button type="button" onClick={() => decorMut.mutate(d.id)}
                    className={`mt-2 min-h-10 w-full rounded-full py-2 text-sm font-bold transition active:scale-95 ${placedNow ? "bg-[var(--surface-alt)] text-[var(--text)]" : "bg-[var(--sage)] text-white"}`}>
                    {placedNow ? "先收起来" : "摆进小窝"}
                  </button>
                ) : (
                  <button type="button" disabled={buyMut.isPending || state.coins < d.price} onClick={() => buyMut.mutate(d.id)}
                    className="mt-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-full bg-[var(--accent)] py-2 text-sm font-bold text-white transition active:scale-95 disabled:opacity-45">
                    <Bone className="h-4 w-4" /> {d.price}
                  </button>
                )}
              </div>
            );
          })}
          <p className="col-span-2 text-center text-xs text-[var(--dim)]">买下的家具会自动摆进小窝，在商店或这里都能随时收放。</p>
        </div>
      )}

      {tab === "bag" && (
        <div className="mt-4 space-y-3">
          <div className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
            <p className="font-display text-base text-[var(--text)]">食物背包</p>
            {catalog.foods.every((f) => (state.inventory[f.id] ?? 0) === 0) ? (
              <p className="mt-2 text-sm text-[var(--dim)]">空空的，去「食物」页补点货吧。</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {catalog.foods.filter((f) => (state.inventory[f.id] ?? 0) > 0).map((f) => {
                  const Icon = FOOD_ICONS[f.id] ?? Soup;
                  return (
                    <li key={f.id} className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]">
                      <Icon className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" />
                      <span className="flex-1 text-sm font-semibold text-[var(--text)]">{f.name}</span>
                      <span className="text-sm text-[var(--dim)]">×{state.inventory[f.id]}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-2 text-xs text-[var(--dim)]">喂食在小窝主页进行，点「喂食」就能打开食盆。</p>
          </div>
          <div className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
            <p className="font-display text-base text-[var(--text)]">已拥有的装扮与家具</p>
            {state.ownedDecor.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--dim)]">还没有呢。攒点骨头币，给小窝添点东西吧。</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {state.ownedDecor.map((id) => {
                  const def = catalog.decor.find((d) => d.id === id);
                  if (!def) return null;
                  return (
                    <span key={id} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]">
                      <Check className="h-3 w-3 text-[var(--sage)]" /> {def.name}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* flagship celebration: a long-saved-for piece comes home — a
          gold burst, its portrait, and one warm line. Shown once per
          purchase; the piece itself is already placed in its room spot. */}
      {celebrate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6" role="dialog" aria-modal="true" aria-label={`${celebrate.name}买回家啦`}>
          <div className="fade-up relative w-full max-w-xs overflow-hidden rounded-3xl bg-[var(--surface)] p-5 text-center shadow-xl">
            <ParticleBurst burstKey={celebrateKey} variant="stars" />
            <div className="pet-bounce mx-auto h-28 w-32">
              <FurnitureArt id={celebrate.id} />
            </div>
            <p className="font-display mt-2 flex items-center justify-center gap-1.5 text-xl text-[var(--text)]">
              <Sparkles className="h-5 w-5 text-[var(--coin)]" aria-hidden="true" />
              {celebrate.name}搬回家啦！
              <Sparkles className="h-5 w-5 text-[var(--coin)]" aria-hidden="true" />
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
              攒了好久的大家伙，终于到家了——已经摆进小窝的专属位置，{pet?.name ?? "小家伙"}正围着它转圈圈呢。
            </p>
            <button
              type="button"
              onClick={() => setCelebrate(null)}
              className="mt-4 min-h-11 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-base text-white shadow transition active:scale-95"
            >
              太开心啦
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
