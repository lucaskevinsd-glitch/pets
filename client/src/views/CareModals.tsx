import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Brush, Check, ClipboardCheck, Footprints, Heart, Pill, Scissors, Sparkles,
  Stethoscope, Syringe, X,
} from "lucide-react";
import { api } from "../api";
import { formatDate, type Catalog, type GameState, type Pet } from "../lib";
import { PetSvg } from "../PetSvg";
import { sfx } from "../sound";

function petKind(pet: Pet): string {
  return pet.speciesId.split("-")[0] ?? "";
}

function ModalShell({
  title, onClose, children, label,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="dialog" aria-label={label}>
      <div className="fade-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-6 shadow-xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl text-[var(--text)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--dim)] transition active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Walk: a stroll to the little park ---------------- */

const WALK_GEAR: Record<string, { gear: string; line: string }> = {
  dog: { gear: "系好牵引绳", line: "尾巴已经摇成小风扇啦" },
  cat: { gear: "穿好牵引背心", line: "步子迈得斯斯文文，像去赴一场约会" },
  rabbit: { gear: "坐进小推车", line: "只露出一个毛茸茸的脑袋，东张西望" },
  hamster: { gear: "钻进遛弯小球", line: "小球滚起来，它在里面跑得可带劲" },
  parrot: { gear: "站上你的肩膀", line: "小爪子抓得稳稳的，风一吹，羽毛飘飘" },
  duck: { gear: "系好小围巾", line: "摇摇摆摆跟在你脚边，一步都不落下" },
  chinchilla: { gear: "等到天擦黑再出门", line: "夜行的小贵族，傍晚才肯赏脸散步" },
  ferret: { gear: "系好防窜牵引绳", line: "已经原地窜了三圈，绳子要抓紧啦" },
  hedgehog: { gear: "放进软软的小篮子", line: "先探出鼻子闻一闻，才肯慢慢爬出来" },
  turtle: { gear: "什么都不用准备", line: "慢慢来，它的速度就是散步本身" },
  goldfish: { gear: "把鱼缸推到窗边", line: "隔着玻璃看公园，泡泡吐了一串" },
};

export function WalkModal({
  state, onState, onClose,
}: {
  state: GameState;
  onState: (s: GameState) => void;
  onClose: () => void;
}) {
  const pet = state.pet as Pet;
  const kind = petKind(pet);
  const gear = WALK_GEAR[kind] ?? WALK_GEAR.dog as { gear: string; line: string };
  const [phase, setPhase] = useState<"ready" | "walking" | "done">("ready");
  const [result, setResult] = useState<{ meet: string; line: string; find: { name: string; isNew: boolean } | null } | null>(null);
  const [error, setError] = useState("");

  const walkMut = useMutation({
    mutationFn: async () => api.goWalk({}),
    onSuccess: (r) => {
      onState(r.state);
      setResult(r.result);
      setPhase("done");
      sfx.chime();
    },
    onError: (e) => {
      setError((e as Error).message);
      setPhase("ready");
    },
  });

  const start = () => {
    setError("");
    setPhase("walking");
    // The stroll itself takes a little moment — the park is not far,
    // but the pet insists on smelling everything on the way.
    setTimeout(() => walkMut.mutate(), 2400);
  };

  return (
    <ModalShell title={`带${pet.name}去散步`} onClose={onClose} label={`带${pet.name}出门散步`}>
      {/* the park */}
      <div className="relative mt-3 h-44 overflow-hidden rounded-3xl bg-gradient-to-b from-[#A8D8EA] via-[#CDEBF7] to-[#BFE3C0] ring-1 ring-[var(--border)]">
        <span className="absolute left-5 top-4 h-9 w-9 rounded-full bg-[#FFD93D] shadow-[0_0_16px_5px_rgba(255,217,61,0.45)]" aria-hidden="true" />
        <span className="absolute left-20 top-7 h-4 w-14 rounded-full bg-white/85" aria-hidden="true" />
        <span className="absolute right-8 top-10 h-3.5 w-11 rounded-full bg-white/70" aria-hidden="true" />
        {/* path */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-[#E8D3AC]" aria-hidden="true" />
        <div className="absolute bottom-0 left-1/2 h-12 w-40 -translate-x-1/2 bg-[#DFC493]" style={{ clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)" }} aria-hidden="true" />
        {/* trees */}
        <span className="absolute bottom-10 left-3 text-[#5FA860]" aria-hidden="true">
          <svg viewBox="0 0 40 52" className="h-14 w-11"><circle cx={20} cy={16} r={14} fill="#7FBF7F" /><circle cx={10} cy={24} r={9} fill="#8FBF9F" /><rect x={18} y={26} width={4.5} height={22} rx={2} fill="#A9744F" /></svg>
        </span>
        <span className="absolute bottom-10 right-3 text-[#5FA860]" aria-hidden="true">
          <svg viewBox="0 0 40 52" className="h-12 w-10"><circle cx={20} cy={16} r={14} fill="#8FBF9F" /><circle cx={30} cy={24} r={9} fill="#7FBF7F" /><rect x={18} y={26} width={4.5} height={22} rx={2} fill="#A9744F" /></svg>
        </span>
        <div className={`absolute bottom-6 left-1/2 w-28 -translate-x-1/2 ${phase === "walking" ? "pet-bounce" : ""}`} style={phase === "walking" ? { animationDuration: "0.7s" } : undefined}>
          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={phase === "done" ? "happy" : "normal"} outfit={pet.outfit} bandaid={pet.bandaid} />
        </div>
      </div>

      {phase === "ready" && (
        <div className="mt-3 text-center">
          <p className="text-sm leading-relaxed text-[var(--text)]">
            先{gear.gear}——{gear.line}。
          </p>
          <p className="mt-1 text-xs text-[var(--dim)]">去小公园走一圈：心情 +12 · 健康 +4 · 亲密度 +3，路上还可能遇见小伙伴、捡到小宝贝。散完步歇 2 小时再去下一趟。</p>
          {error && <p className="mt-2 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-sm text-[var(--text)]">{error}</p>}
          <button
            type="button"
            onClick={start}
            className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 font-display text-base text-white shadow transition active:scale-95"
          >
            <Footprints className="h-5 w-5" aria-hidden="true" /> 出发，去小公园
          </button>
        </div>
      )}

      {phase === "walking" && (
        <p className="mt-4 animate-pulse text-center font-display text-base text-[var(--text)]">
          散步中……{pet.name}一路东闻闻、西看看，脚步轻快得像踩着小鼓点
        </p>
      )}

      {phase === "done" && result && (
        <div className="fade-up mt-3">
          <div className="rounded-2xl bg-[var(--surface-alt)] px-3.5 py-3 ring-1 ring-[var(--border)]">
            <p className="flex items-center gap-1.5 font-display text-base text-[var(--text)]">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--coin)]" aria-hidden="true" />
              路上遇见了{result.meet}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">{result.line}</p>
            {result.find && (
              <p className="mt-1.5 text-sm font-semibold text-[var(--accent-strong)]">
                {result.find.isNew ? `还捡到了${result.find.name}，已经收进小发现图鉴啦！` : `还捡到了一个${result.find.name}！`}
              </p>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-[var(--dim)]">已经散过 {state.walkCount} 次步啦 · 新鲜空气是最好的零食</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-3 min-h-12 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-base text-white shadow transition active:scale-95"
          >
            回家啦
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ---------------- Grooming: brushing + nail trimming ---------------- */

export function GroomModal({
  state, onState, onClose, showToast,
}: {
  state: GameState;
  onState: (s: GameState) => void;
  onClose: () => void;
  showToast: (t: string) => void;
}) {
  const pet = state.pet as Pet;
  const [tab, setTab] = useState<"brush" | "nails">("brush");

  /* --- brushing: drag the comb over the pet; strokes are real travel --- */
  const [strokes, setStrokes] = useState(0);
  const [comb, setComb] = useState<{ x: number; y: number } | null>(null);
  const [furDots, setFurDots] = useState(0);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const travel = useRef(0);
  const brushBoxRef = useRef<HTMLDivElement>(null);

  const brushMut = useMutation({
    mutationFn: async (n: number) => api.brushPet({ strokes: n }),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      sfx.pop();
      onClose();
    },
    onError: (e) => showToast((e as Error).message),
  });

  const onBrushMove = (clientX: number, clientY: number) => {
    const box = brushBoxRef.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    setComb({ x, y });
    if (lastPos.current) {
      travel.current += Math.hypot(x - lastPos.current.x, y - lastPos.current.y);
      // One "stroke" ≈ a full pass across the pet (about 55% of the box).
      const n = Math.floor(travel.current / 55);
      if (n !== strokes) {
        setStrokes(n);
        if (n > 0 && n % 5 === 0) setFurDots((d) => Math.min(14, d + 2));
        if (n > 0 && n % 3 === 0) sfx.pop();
      }
    }
    lastPos.current = { x, y };
  };

  /* --- nails: five little claws; the paw sometimes shyly pulls away --- */
  const [clawsDone, setClawsDone] = useState<boolean[]>([false, false, false, false, false]);
  const [shyPaw, setShyPaw] = useState(false);
  const nailsMut = useMutation({
    mutationFn: async (n: number) => api.trimNails({ claws: n }),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      sfx.chime();
      onClose();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const tapClaw = (i: number) => {
    if (clawsDone[i] || shyPaw) return;
    // About one tap in four, the paw pulls back for a breath — it always
    // comes back. Cooperation is a game, never a punishment.
    if (Math.random() < 0.22 && clawsDone.filter(Boolean).length < 4) {
      setShyPaw(true);
      setTimeout(() => setShyPaw(false), 900);
      return;
    }
    sfx.pop();
    setClawsDone((cur) => cur.map((v, j) => (j === i ? true : v)));
  };
  const clawsCount = clawsDone.filter(Boolean).length;

  return (
    <ModalShell title={`${pet.name}的美容时间`} onClose={onClose} label={`给${pet.name}美容`}>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-alt)] p-1 ring-1 ring-[var(--border)]" role="tablist" aria-label="美容项目">
        {([
          { id: "brush" as const, label: "梳毛", icon: Brush },
          { id: "nails" as const, label: "剪指甲", icon: Scissors },
        ]).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition ${tab === t.id ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}
          >
            <t.icon className="h-4 w-4" aria-hidden="true" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "brush" && (
        <div>
          <p className="mt-3 text-center text-sm text-[var(--dim)]">按住，在{pet.name}身上慢慢拖动梳子——梳得越久，毛越顺，还能攒出小毛球哦</p>
          <div
            ref={brushBoxRef}
            className="relative mx-auto mt-2 w-60 max-w-[75%] touch-none select-none"
            onPointerMove={(e) => onBrushMove(e.clientX, e.clientY)}
            onPointerDown={(e) => onBrushMove(e.clientX, e.clientY)}
            onPointerLeave={() => { setComb(null); lastPos.current = null; }}
            role="application"
            aria-label={`拖动给${pet.name}梳毛`}
          >
            <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={strokes >= 8 ? "happy" : "normal"} outfit={pet.outfit} bandaid={pet.bandaid} />
            {/* brushed-off fur drifting down */}
            {Array.from({ length: furDots }).map((_, i) => (
              <span
                key={i}
                className="note-float absolute h-2.5 w-2.5 rounded-full bg-[var(--surface-alt)] ring-1 ring-[var(--border)]"
                style={{ left: `${18 + ((i * 29) % 62)}%`, top: `${58 + ((i * 13) % 30)}%`, animationDelay: `${(i % 5) * 0.3}s` }}
                aria-hidden="true"
              />
            ))}
            {comb && (
              <span className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${comb.x}%`, top: `${comb.y}%` }} aria-hidden="true">
                <svg viewBox="0 0 40 30" className="h-8 w-10 drop-shadow">
                  <rect x={2} y={4} width={26} height={8} rx={4} fill="#F2708A" />
                  {[6, 11, 16, 21, 26].map((x) => (
                    <rect key={x} x={x} y={12} width={2.6} height={11} rx={1.3} fill="#E0526E" />
                  ))}
                  <rect x={28} y={6} width={10} height={5} rx={2.5} fill="#E0526E" />
                </svg>
              </span>
            )}
          </div>
          <p className="text-center text-sm font-semibold text-[var(--text)]">已梳 {strokes} 下 {strokes >= 15 ? "· 毛球正在成形啦" : strokes >= 8 ? "· 可以收工啦" : "· 再梳几下嘛"}</p>
          <button
            type="button"
            disabled={brushMut.isPending || strokes < 8}
            onClick={() => brushMut.mutate(strokes)}
            className="mt-3 min-h-12 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-base text-white shadow transition active:scale-95 disabled:opacity-45"
          >
            梳完啦
          </button>
        </div>
      )}

      {tab === "nails" && (
        <div>
          <p className="mt-3 text-center text-sm text-[var(--dim)]">一只一只点小爪子上的指甲，轻轻剪短。它有点紧张，爪子偶尔会缩回去——等一等，它会再伸出来的（每天一次）</p>
          <div className="relative mx-auto mt-1 w-52 max-w-[70%]">
            <div className={shyPaw ? "pet-shake" : ""}>
              <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={clawsCount >= 5 ? "happy" : "normal"} outfit={pet.outfit} showPaw bandaid={pet.bandaid} />
            </div>
            {shyPaw && (
              <p className="fade-up absolute inset-x-0 -bottom-2 text-center text-xs font-semibold text-[var(--accent-strong)]">它把爪子缩回去啦……等一下下，它在做心理建设</p>
            )}
          </div>
          <div className="mt-4 flex items-start justify-center gap-2.5" role="group" aria-label="五只小爪子的指甲">
            {clawsDone.map((done, i) => (
              <button
                key={i}
                type="button"
                disabled={done}
                onClick={() => tapClaw(i)}
                aria-label={done ? `第 ${i + 1} 只爪子已剪好` : `剪第 ${i + 1} 只爪子的指甲`}
                className={`flex h-12 w-10 flex-col items-center justify-end rounded-b-full rounded-t-2xl pb-1 ring-2 transition active:scale-95 ${done ? "bg-[var(--sage)]/30 ring-[var(--sage)]" : "bg-[var(--surface-alt)] ring-[var(--border)]"}`}
              >
                <span className={`block h-3.5 w-4 rounded-t-full ${done ? "bg-[var(--sage)]" : "bg-[#FFFDF8] ring-1 ring-[var(--dim)]/50"}`} aria-hidden="true" />
                <span className="mt-1 text-[10px] font-bold text-[var(--text)]">{done ? "好啦" : `${i + 1}`}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-sm font-semibold text-[var(--text)]">{clawsCount} / 5 只小爪子</p>
          <button
            type="button"
            disabled={nailsMut.isPending || clawsCount < 5}
            onClick={() => nailsMut.mutate(clawsCount)}
            className="mt-3 min-h-12 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-base text-white shadow transition active:scale-95 disabled:opacity-45"
          >
            全部剪完啦
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ---------------- Pet hospital: checkups + the vaccine book ---------------- */

export function VetModal({
  state, catalog, onState, onClose, showToast,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
  onClose: () => void;
  showToast: (t: string) => void;
}) {
  const pet = state.pet as Pet;
  const [freshReport, setFreshReport] = useState<{ weightKg: number; teeth: string; coat: string; note: string } | null>(null);
  const stored = state.vet.checkups[0] ?? null;
  const latest = freshReport ?? stored;

  const checkupMut = useMutation({
    mutationFn: async () => api.vetCheckup({}),
    onSuccess: (r) => {
      onState(r.state);
      setFreshReport(r.result);
      sfx.chime();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const vaccinateMut = useMutation({
    mutationFn: async (vaccineId: string) => api.vaccinate({ vaccineId }),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      sfx.bell();
    },
    onError: (e) => showToast((e as Error).message),
  });

  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
  })();
  const checkedToday = state.vet.checkups.some((c) => {
    const d = new Date(c.at);
    return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}` === todayStr;
  });

  return (
    <ModalShell title="宠物医院" onClose={onClose} label={`${pet.name}的宠物医院`}>
      <div className="mx-auto mt-1 w-32">
        <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={pet.sick ? "sick" : "happy"} outfit={pet.outfit} bandaid={pet.bandaid} />
      </div>
      <p className="text-center text-xs text-[var(--dim)]">这里的医生说话轻轻的，检查也轻轻的——{pet.name}一点都不用怕</p>

      {/* checkup */}
      <div className="mt-3 rounded-3xl bg-[var(--bg)] p-3.5 ring-1 ring-[var(--border)]">
        <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
          <ClipboardCheck className="h-5 w-5 text-[var(--sage)]" aria-hidden="true" /> 健康体检
          <span className="ml-auto text-xs font-normal text-[var(--dim)]">每天一次</span>
        </p>
        {latest ? (
          <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-[var(--text)]">
            <p className="text-xs text-[var(--dim)]">{freshReport ? "刚刚出炉的体检小报告" : stored ? `最近一次体检 · ${formatDate(stored.at)}` : ""}</p>
            <p>体重：<b>{latest.weightKg.toFixed(1)} kg</b>，长势稳稳的</p>
            <p>牙齿：{latest.teeth}</p>
            <p>毛发：{latest.coat}</p>
            <p className="rounded-2xl bg-[var(--surface)] px-3 py-2 ring-1 ring-[var(--border)]">
              <Heart className="mr-1 inline h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              医生的话：{latest.note}
            </p>
          </div>
        ) : (
          <p className="mt-1.5 text-sm text-[var(--dim)]">还没有体检过。第一次总是有点紧张，但医生备了小零食哦。</p>
        )}
        <button
          type="button"
          disabled={checkupMut.isPending || checkedToday}
          onClick={() => checkupMut.mutate()}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--sage)] py-2.5 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-45"
        >
          <Stethoscope className="h-4 w-4" aria-hidden="true" />
          {checkedToday ? "今天已经体检过啦" : "做一次体检"}
        </button>
      </div>

      {/* vaccine book */}
      <div className="mt-3 rounded-3xl bg-[var(--bg)] p-3.5 ring-1 ring-[var(--border)]">
        <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
          <Syringe className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" /> 疫苗本
          <span className="ml-auto text-xs font-normal text-[var(--dim)]">{state.vet.vaccines.length} / {catalog.vaccines.length} 针</span>
        </p>
        <ul className="mt-2 space-y-2">
          {catalog.vaccines.map((v) => {
            const record = state.vet.vaccines.find((x) => x.id === v.id);
            return (
              <li key={v.id} className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] px-3 py-2.5 ring-1 ring-[var(--border)]">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${record ? "bg-[var(--sage)] text-white" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`} aria-hidden="true">
                  {record ? <Check className="h-4 w-4" /> : <Pill className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--text)]">{v.name}</span>
                  <span className="block text-xs leading-relaxed text-[var(--dim)]">
                    {record ? `${formatDate(record.at)} 已接种` : v.desc}
                  </span>
                </span>
                {!record && (
                  <button
                    type="button"
                    disabled={vaccinateMut.isPending}
                    onClick={() => vaccinateMut.mutate(v.id)}
                    aria-label={`给${pet.name}接种${v.name}`}
                    className="min-h-10 shrink-0 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-sm text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                  >
                    接种
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">打完疫苗，脸蛋上会贴一张小创可贴，是勇敢的勋章，大约贴一天。</p>
      </div>
    </ModalShell>
  );
}
