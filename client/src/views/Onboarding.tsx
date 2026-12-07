import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, BedDouble, Check, Heart, Lock, Sparkles, UtensilsCrossed, Volleyball } from "lucide-react";
import { api } from "../api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import type { Catalog, GameState } from "../lib";
import { PetSvg } from "../PetSvg";
import { CoinBadge, PrimaryButton } from "../ui";

const FIELDS = actionFields<typeof Actions>();

function Steps({ current }: { current: 1 | 2 }) {
  const steps = ["准备小窝", "挑选伙伴", "取名回家"];
  return (
    <ol className="mx-auto flex max-w-xs items-center justify-center gap-1.5" aria-label="领养进度">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = n === current;
        const done = n < current;
        return (
          <li key={label} className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                active
                  ? "bg-[var(--accent)] text-white shadow-sm"
                  : done
                    ? "bg-[var(--sage)]/30 text-[var(--text)]"
                    : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"
              }`}
            >
              {done ? <Check className="h-3 w-3" aria-hidden="true" /> : <span>{n}</span>}
              {label}
            </span>
            {n < steps.length && <span className="h-px w-3 bg-[var(--border)]" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

const ADOPT_TASKS = [
  {
    id: "nest" as const, icon: BedDouble, title: "布置小窝", action: "铺好小窝",
    desc: "铺好软软的垫子，角落留一盏小灯——它来的时候，要像回到家一样。",
  },
  {
    id: "bowl" as const, icon: UtensilsCrossed, title: "备好食盆", action: "倒上清水",
    desc: "洗干净食盆，倒上清水。第一顿饭，要吃得有仪式感。",
  },
  {
    id: "toy" as const, icon: Volleyball, title: "准备一件玩具", action: "放好玩具",
    desc: "挑一个不会吓到它的小玩具，放在小窝边，写着：等你来玩。",
  },
];

/** Preview of the adoption centre shown on the preparation screen: the six
 *  companions waiting inside, locked until the three small tasks are done. */
function CenterPreview({
  catalog, doneCount, unlocked, onEnter,
}: {
  catalog: Catalog;
  doneCount: number;
  unlocked: boolean;
  onEnter?: () => void;
}) {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-base text-[var(--text)]">领养中心</p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${unlocked ? "bg-[var(--sage)]/30 text-[var(--text)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`}>
          {unlocked ? "大门已打开" : `已完成 ${doneCount} / 3`}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-x-2 gap-y-3">
        {catalog.species.map((s) => (
          <div key={s.id} className="min-w-0 text-center">
            <div className={unlocked ? "" : "opacity-55 saturate-50"}>
              <PetSvg speciesId={s.id} stage="baby" expression={unlocked ? "happy" : "normal"} className="mx-auto w-full max-w-16" />
            </div>
            <p className="mt-0.5 text-[13px] font-semibold leading-tight text-[var(--text)]">{s.tempName}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-[var(--dim)]">{s.breed}</p>
          </div>
        ))}
      </div>
      <p className={`mt-2 flex items-center justify-center gap-1.5 text-center text-xs ${unlocked ? "font-semibold text-[var(--accent-strong)]" : "text-[var(--dim)]"}`}>
        {unlocked ? (
          <>它们都在里面等你，点这里进去挑选伙伴 <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></>
        ) : (
          <><Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> 完成 3 件小事，领养中心的大门就会打开</>
        )}
      </p>
    </>
  );
  const cardClass = "block w-full rounded-3xl bg-[var(--surface)] p-3.5 shadow-sm ring-1 ring-[var(--border)]";
  if (unlocked) {
    return (
      <button type="button" onClick={onEnter} aria-label="进入领养中心挑选伙伴" className={`${cardClass} text-left transition active:scale-[0.99]`}>
        {inner}
      </button>
    );
  }
  return (
    <section aria-label="领养中心预览" className={cardClass}>
      {inner}
    </section>
  );
}

const KIND_FILTERS: { id: string; label: string; kinds: string[] | null }[] = [
  { id: "all", label: "全部", kinds: null },
  { id: "catdog", label: "猫猫狗狗", kinds: ["cat", "dog"] },
  { id: "small", label: "小宠天地", kinds: ["rabbit", "hamster", "chinchilla", "ferret", "hedgehog"] },
  { id: "special", label: "特别伙伴", kinds: ["parrot", "duck", "turtle", "goldfish"] },
];

export function Onboarding({
  state, catalog, onState, onAdopted, onEnterHome,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
  onAdopted?: () => void;
  onEnterHome?: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState("all");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [nameError, setNameError] = useState("");
  // Optional birthday (month / day selects): left empty, the adoption
  // month-day becomes the pet's special day instead.
  const [bMonth, setBMonth] = useState("");
  const [bDay, setBDay] = useState("");
  const [justAdopted, setJustAdopted] = useState(false);
  // True when this session started on the preparation screen: after the third
  // task the phase flips to "adopt", and we first show the now-unlocked
  // adoption-centre preview as the doorway into the roster.
  const [sawPrep] = useState(state.phase === "onboarding");
  const [enteredCenter, setEnteredCenter] = useState(false);

  const taskMut = useMutation({
    mutationFn: async (task: "nest" | "bowl" | "toy") => api.completeAdoptTask({ task }),
    onSuccess: (r) => onState(r.state),
  });
  const adoptMut = useMutation({
    mutationFn: async () => api.adoptPet({
      speciesId: selected as string,
      name: name.trim(),
      message: message.trim(),
      ...(bMonth && bDay ? { birthday: `${bMonth.padStart(2, "0")}-${bDay.padStart(2, "0")}` } : {}),
    }),
    onSuccess: (r) => {
      // Tell App before the state flips to "home", so Onboarding stays
      // mounted and the welcome screen below actually renders.
      onAdopted?.();
      onState(r.state);
      setJustAdopted(true);
    },
  });

  if (state.phase === "home" && justAdopted && state.pet) {
    const pet = state.pet;
    const info = catalog.species.find((s) => s.id === pet.speciesId);
    return (
      <div className="fade-up mx-auto max-w-md px-4 pb-10 pt-8 text-center">
        <div className="mx-auto w-56">
          <div className="pet-bounce">
            <PetSvg speciesId={pet.speciesId} stage="baby" expression="happy" />
          </div>
        </div>
        <h1 className="font-display mt-2 text-3xl text-[var(--text)]">欢迎回家，{pet.name}！</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          从今天起，你们就是彼此的家人啦。<br />小窝已经准备好了，它正探着头到处看呢。
        </p>
        <div className="mt-6 rounded-3xl bg-[var(--surface)] p-5 text-left shadow-sm ring-1 ring-[var(--border)]">
          <p className="font-display text-center text-lg text-[var(--accent-strong)]">领 养 证</p>
          <div className="mt-3 space-y-2 text-sm text-[var(--text)]">
            <p>小家伙：<b>{pet.name}</b>（{info?.breed}）</p>
            <p>领养日期：{new Date(pet.adoptedAt).getFullYear()} 年 {new Date(pet.adoptedAt).getMonth() + 1} 月 {new Date(pet.adoptedAt).getDate()} 日</p>
            {pet.birthday && <p>生日：{Number(pet.birthday.slice(0, 2))} 月 {Number(pet.birthday.slice(3, 5))} 日（每年的这一天，小窝都会为它庆祝）</p>}
            {pet.message && <p>主人寄语：「{pet.message}」</p>}
            <p className="text-[var(--dim)]">这张证书会一直收在「我的宠物」里，日期不会变，就像你们的约定一样。</p>
          </div>
        </div>
        <PrimaryButton className="mt-6 w-full" onClick={() => { setJustAdopted(false); onEnterHome?.(); }}>
          推开小窝的门
        </PrimaryButton>
      </div>
    );
  }

  if (state.phase === "onboarding") {
    const doneCount = Object.values(state.adoptTasks).filter(Boolean).length;
    return (
      <div className="mx-auto max-w-md px-4 pb-10 pt-8">
        <Steps current={1} />
        <div className="mt-5 text-center">
          <p className="font-display text-lg text-[var(--peach)]">在遇见它之前</p>
          <h1 className="font-display mt-1 text-3xl text-[var(--text)]">先把小窝准备好</h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[var(--dim)]">
            领养不是把一只小动物带回家，而是把一个小生命接进生活里。先完成三件小事，仪式感拉满，再去接它。
          </p>
        </div>
        <div className="mt-6 space-y-3">
          {ADOPT_TASKS.map((t) => {
            const done = state.adoptTasks[t.id];
            const Icon = t.icon;
            return (
              <div key={t.id} className={`rounded-3xl p-4 shadow-sm ring-1 transition ${done ? "bg-[var(--surface-alt)] ring-[var(--border)]" : "bg-[var(--surface)] ring-[var(--border)]"}`}>
                <div className="flex items-start gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${done ? "bg-[var(--sage)] text-white" : "bg-[var(--surface-alt)] text-[var(--peach)]"}`}>
                    {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base text-[var(--text)]">{t.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[var(--dim)]">{t.desc}</p>
                  </div>
                </div>
                {!done && (
                  <button
                    type="button"
                    disabled={taskMut.isPending}
                    onClick={() => taskMut.mutate(t.id)}
                    className="mt-3 min-h-10 w-full rounded-full bg-[var(--accent)] py-2 font-display text-sm text-white transition active:scale-95 disabled:opacity-50"
                  >
                    {t.action}
                  </button>
                )}
                {done && <p className="mt-2 text-center text-xs text-[var(--sage)]">准备好啦 ✓</p>}
              </div>
            );
          })}
        </div>
        <div className="mt-5">
          <CenterPreview catalog={catalog} doneCount={doneCount} unlocked={false} />
        </div>
        <div className="mt-5">
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface)] ring-1 ring-[var(--border)]">
            <div className="h-full rounded-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${(doneCount / 3) * 100}%` }} />
          </div>
          <p className="mt-2 text-center text-sm text-[var(--dim)]">已完成 {doneCount} / 3 · 全部完成后，领养中心的大门就会打开，还会送你 50 枚骨头币</p>
        </div>
      </div>
    );
  }

  // Just finished the three tasks in this session: the preview is now the
  // open doorway into the adoption centre.
  if (state.phase === "adopt" && sawPrep && !enteredCenter) {
    return (
      <div className="fade-up mx-auto max-w-md px-4 pb-10 pt-8">
        <Steps current={2} />
        <div className="mt-5 text-center">
          <p className="font-display text-lg text-[var(--peach)]">三件小事都完成啦</p>
          <h1 className="font-display mt-1 text-3xl text-[var(--text)]">领养中心的大门打开了</h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[var(--dim)]">
            小窝、食盆、玩具都准备好了，50 枚骨头币也已经放进你的口袋。里面有十四个小家伙，正在探头看你呢。
          </p>
        </div>
        <div className="mt-6">
          <CenterPreview catalog={catalog} doneCount={3} unlocked onEnter={() => setEnteredCenter(true)} />
        </div>
        <PrimaryButton className="mt-5 w-full" onClick={() => setEnteredCenter(true)}>
          <span className="inline-flex items-center gap-2">走进领养中心 <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
        </PrimaryButton>
      </div>
    );
  }

  // phase === "adopt": roster + naming
  const chosen = catalog.species.find((s) => s.id === selected);
  return (
    <div className="mx-auto max-w-md px-4 pb-10 pt-6">
      <Steps current={2} />
      <div className="mt-5 flex items-center justify-between">
        <h1 className="font-display text-2xl text-[var(--text)]">领养中心</h1>
        <CoinBadge coins={state.coins} />
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">每一只都在等一个家。慢慢看，它也在看你呢——对上眼了，就是缘分。</p>
      <div className="fade-up mt-3 flex items-center gap-2 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-sm text-[var(--text)]">
        <Sparkles className="h-4 w-4 shrink-0 text-[var(--peach)]" aria-hidden="true" />
        小窝准备好啦！领养中心送了你 {state.coins} 枚骨头币，回家先给新家人买顿好吃的吧。
      </div>

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="按类型筛选宠物">
        {KIND_FILTERS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={kindFilter === f.id}
            onClick={() => setKindFilter(f.id)}
            className={`min-h-9 shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${kindFilter === f.id ? "bg-[var(--accent)] text-white shadow-sm" : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"}`}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--dim)]">共 {catalog.species.length} 只 · 每只都有自己的性格和独门本领，卡片上都写着哦</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {catalog.species.filter((s) => {
          const f = KIND_FILTERS.find((x) => x.id === kindFilter);
          return !f || !f.kinds || f.kinds.includes(s.kind);
        }).map((s) => {
          const active = selected === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-label={`选择${s.breed} ${s.tempName}`}
              onClick={() => {
                setSelected(s.id);
                if (!name) setName(s.tempName);
              }}
              className={`rounded-3xl bg-[var(--surface)] p-3 text-left shadow-sm ring-2 transition active:scale-[0.98] ${active ? "ring-[var(--accent)]" : "ring-[var(--border)]"}`}
            >
              <PetSvg speciesId={s.id} stage="baby" expression={active ? "happy" : "normal"} className="mx-auto w-28" />
              <p className="font-display text-center text-base text-[var(--text)]">{s.tempName} · {s.breed}</p>
              <p className="mt-1 flex flex-wrap justify-center gap-1">
                <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-xs font-bold text-[var(--accent-strong)] ring-1 ring-[var(--accent)]/40">性格 · {s.personality}</span>
                {s.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs text-[var(--peach)]">{tag}</span>
                ))}
              </p>
              {s.feature && <p className="mt-1.5 text-center text-xs font-semibold leading-snug text-[var(--text)]">{s.feature}</p>}
              {s.mechanic && <p className="mt-1 text-left text-[11px] leading-snug text-[var(--dim)]">特点：{s.mechanic}</p>}
            </button>
          );
        })}
      </div>

      {chosen && (
        <div className="fade-up mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
          <div className="mx-auto w-32">
            <div className="pet-bounce">
              <PetSvg speciesId={chosen.id} stage="baby" expression="happy" />
            </div>
          </div>
          <p className="text-center text-sm font-semibold text-[var(--accent-strong)]">它已经等不及要跟你回家啦</p>
          <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-[var(--text)]">
            <Heart className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            {chosen.intro}
          </p>
          {chosen.mechanic && <p className="mt-2 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-xs leading-relaxed text-[var(--text)]">它的独门特点：{chosen.mechanic}</p>}
          <div className="mt-4">
            <label htmlFor="pet-name" className="text-sm font-semibold text-[var(--text)]">给它起个名字</label>
            <input
              id="pet-name"
              {...FIELDS.adoptPet.name}
              value={name}
              onChange={(e) => { setName(e.target.value); setNameError(""); }}
              placeholder="比如：年糕、布丁、小满……"
              className="mt-1.5 w-full rounded-2xl bg-[var(--bg)] px-4 py-2.5 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            {nameError && <p className="mt-1 text-sm text-[var(--accent-strong)]">{nameError}</p>}
          </div>
          <div className="mt-3">
            <label htmlFor="pet-message" className="text-sm font-semibold text-[var(--text)]">主人寄语（会写在领养证上）</label>
            <input
              id="pet-message"
              {...FIELDS.adoptPet.message}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="比如：余生请多指教，我的小宝贝"
              className="mt-1.5 w-full rounded-2xl bg-[var(--bg)] px-4 py-2.5 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          <div className="mt-3">
            <span id="pet-birthday-label" className="text-sm font-semibold text-[var(--text)]">它的生日（可选）</span>
            <div className="mt-1.5 flex items-center gap-2" role="group" aria-labelledby="pet-birthday-label">
              <select
                aria-label="生日月份"
                value={bMonth}
                onChange={(e) => setBMonth(e.target.value)}
                className="min-h-11 flex-1 rounded-2xl bg-[var(--bg)] px-3 py-2.5 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">月</option>
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i + 1} value={`${i + 1}`}>{i + 1} 月</option>
                ))}
              </select>
              <select
                aria-label="生日日期"
                value={bDay}
                onChange={(e) => setBDay(e.target.value)}
                className="min-h-11 flex-1 rounded-2xl bg-[var(--bg)] px-3 py-2.5 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">日</option>
                {Array.from({ length: 31 }).map((_, i) => (
                  <option key={i + 1} value={`${i + 1}`}>{i + 1} 日</option>
                ))}
              </select>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">知道它生日的话就填上，那天小窝会挂彩带、备蛋糕；不填也没关系，领养日就是它最特别的日子。</p>
          </div>
          <PrimaryButton
            className="mt-4 w-full"
            disabled={adoptMut.isPending}
            onClick={() => {
              if (!name.trim()) { setNameError("先给它起个名字吧，它会在领养证上等这个名字。"); return; }
              adoptMut.mutate();
            }}
          >
            <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4" /> 带 {name.trim() || chosen.tempName} 回家</span>
          </PrimaryButton>
          {adoptMut.isError && <p className="mt-2 text-center text-sm text-[var(--accent-strong)]">{(adoptMut.error as Error).message}</p>}
        </div>
      )}
    </div>
  );
}
