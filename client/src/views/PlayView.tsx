import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bone, Candy, CircleDot, CupSoda, Flame, Gift, Hand, Heart, Info, Medal, MousePointer2, Sparkles, Target, Timer } from "lucide-react";
import { api } from "../api";
import type { GameState, Pet } from "../lib";
import { PetSvg } from "../PetSvg";
import { ParticleBurst, PrimaryButton } from "../ui";

type GameId = "catch" | "teaser" | "cups" | "ball";

const GAME_INFO: { id: GameId; name: string; desc: string; icon: typeof Candy }[] = [
  { id: "catch", name: "接零食", desc: "零食从天上掉下来啦，左右移动小家伙接住它们。接得越多，奖励越多；漏掉 8 个就结束咯。", icon: Candy },
  { id: "teaser", name: "逗宠棒", desc: "拖动逗宠棒逗它玩，它会追着扑过来。让它扑中越多越好——太快它可追不上，逗宠物讲究欲擒故纵。", icon: MousePointer2 },
  { id: "cups", name: "找零食", desc: "零食藏在杯子下面，杯子会眼花缭乱地换位置。盯紧了，猜中得分，猜错也没关系，慢慢来。", icon: CupSoda },
  { id: "ball", name: "接球大赛", desc: "你把球一个接一个抛下来，它在下面左右飞奔接球。节奏比接零食更快——连续接住不断线，就能攒出漂亮的连击！", icon: CircleDot },
];

/* First-time how-to: three short lines (goal / control / reward) shown the
 * first time each game is opened, remembered in localStorage, and always
 * re-viewable from the game list's 玩法说明 button. Purely additive — it
 * never locks or gates the game beyond that first read. */
const HOWTO: Record<GameId, { goal: string; control: string; reward: string }> = {
  catch: {
    goal: "接住掉下来的零食，45 秒里接得越多越好，漏满 8 个就结束",
    control: "手指或鼠标在画面里左右滑动，它会跟着你跑",
    reward: "接住 1 个 +1 骨头币（最多 40），亲密度 +5",
  },
  teaser: {
    goal: "逗它扑中逗宠棒，45 秒里扑中越多越好",
    control: "按住拖动逗宠棒——拖太快它只能追、扑不到；慢下来或者停一停，它蓄满力气就扑啦。扑中后它会抱着玩具开心一小会儿，再接着追——这就叫欲擒故纵。棒子不动，它就不想扑啦，动一动陪它玩。",
    reward: "扑中 1 次 +2 骨头币（最多 40），亲密度 +5",
  },
  cups: {
    goal: "盯住藏着零食的那个杯子，猜中它在哪儿",
    control: "杯子换完位置后，点一点你觉得对的那个杯子",
    reward: "猜中 1 次 +9 骨头币（最多 45），亲密度 +5",
  },
  ball: {
    goal: "30 秒里接住尽可能多的球，连续接住不断线，攒出连击",
    control: "手指或鼠标在画面里左右滑动，它会跟着你飞奔",
    reward: "接住 1 个 +1 骨头币，连击越长奖励越高（最多 45），亲密度 +5",
  },
};

function howtoSeen(game: GameId): boolean {
  try { return window.localStorage.getItem(`ycxw-howto-${game}`) === "1"; } catch { return true; }
}
function markHowtoSeen(game: GameId): void {
  try { window.localStorage.setItem(`ycxw-howto-${game}`, "1"); } catch { /* private mode */ }
}

/** The pet's own warm line after a game — even a zero score is praised for
 *  the companionship, never blamed. */
function petAfterLine(game: GameId, score: number, name: string): string {
  if (game === "catch") {
    return score <= 0
      ? `一个都没接住也没关系呀——陪你玩，${name}就很开心了！`
      : `零食雨好好玩！${name}跑得耳朵都飞起来啦，下次还一起玩！`;
  }
  if (game === "teaser") {
    return score <= 0
      ? `虽然没扑中，追着你跑来跑去，${name}也开心坏了！`
      : `扑到了扑到了！你的手速刚刚好，${name}觉得你们最合拍啦！`;
  }
  if (game === "ball") {
    return score <= 0
      ? `球跑得太快啦，不过追着球满场跑，${name}已经快乐得冒泡了！`
      : `接球接得行云流水！${name}跑得四只小爪子都快冒火星啦，还想再来一局！`;
  }
  return score <= 0
    ? `杯子转得太快啦，不过陪你一起猜，${name}就很开心！`
    : `你的眼睛比${name}的鼻子还灵！下次把零食藏深一点试试？`;
}

function scoreLabel(game: GameId, score: number): string {
  if (game === "catch") return `接住 ${score} 个`;
  if (game === "teaser") return `扑中 ${score} 次`;
  if (game === "ball") return `接住 ${score} 个球`;
  return `猜中 ${score} 次`;
}

function HowtoOverlay({
  game, petName, startLabel, onClose,
}: {
  game: GameId;
  petName: string;
  startLabel: boolean;
  onClose: () => void;
}) {
  const info = GAME_INFO.find((g) => g.id === game) as (typeof GAME_INFO)[number];
  const how = HOWTO[game];
  const rows = [
    { icon: Target, label: "目标", text: how.goal },
    { icon: Hand, label: "操作", text: how.control },
    { icon: Bone, label: "奖励", text: how.reward },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 pb-8 sm:items-center" role="dialog" aria-modal="true" aria-label={`${info.name}玩法说明`}>
      <div className="fade-up w-full max-w-sm rounded-3xl bg-[var(--surface)] p-5 shadow-xl ring-1 ring-[var(--border)]">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-alt)]">
            <info.icon className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xl leading-tight text-[var(--text)]">{info.name}</p>
            <p className="text-xs text-[var(--dim)]">{petName}教你玩，三句话就懂</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5">
          {rows.map((r) => (
            <li key={r.label} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text)]">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)]">
                <r.icon className="h-3.5 w-3.5 text-[var(--peach)]" aria-hidden="true" />
              </span>
              <span><b className="mr-1">{r.label}</b>{r.text}</span>
            </li>
          ))}
        </ul>
        <PrimaryButton className="mt-5 w-full" onClick={onClose}>
          {startLabel ? "知道了，开始玩！" : "知道了"}
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ---------------- Catch snacks ---------------- */

interface Snack { id: number; x: number; y: number; speed: number; kind: number }
const SNACK_COLORS = ["#F2708A", "#F5B942", "#8FBF9F", "#7FB6CC", "#F59E6C"];

function CatchGame({ pet, onFinish }: { pet: Pet; onFinish: (score: number) => void }) {
  const [petX, setPetX] = useState(50);
  const [snacks, setSnacks] = useState<Snack[]>([]);
  const [caught, setCaught] = useState(0);
  const [missed, setMissed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [over, setOver] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const [cheer, setCheer] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const snacksRef = useRef<Snack[]>([]);
  const stateRef = useRef({ caught: 0, missed: 0, over: false });
  stateRef.current = { caught, missed, over };
  const timeLeftRef = useRef(timeLeft);
  timeLeftRef.current = timeLeft;
  const petXRef = useRef(petX);
  petXRef.current = petX;

  useEffect(() => {
    // Spawn loop: gentle for the first half, then snacks fall a little
    // faster and a little more often so a full round builds to a finish.
    let alive = true;
    let timer = 0;
    const spawnOne = () => {
      if (!alive) return;
      if (!stateRef.current.over) {
        const late = timeLeftRef.current <= 22;
        idRef.current += 1;
        snacksRef.current = [...snacksRef.current.slice(-14), {
          id: idRef.current, x: 6 + Math.random() * 86, y: -6,
          speed: (1.5 + Math.random() * 1.6) * (late ? 1.3 : 1),
          kind: Math.floor(Math.random() * 5),
        }];
        setSnacks(snacksRef.current);
        timer = window.setTimeout(spawnOne, late ? 480 : 640);
      }
    };
    timer = window.setTimeout(spawnOne, 350);
    const fall = setInterval(() => {
      if (stateRef.current.over) return;
      const next: Snack[] = [];
      let addCaught = 0;
      let addMissed = 0;
      for (const s of snacksRef.current) {
        const y = s.y + s.speed;
        if (y > 76 && y < 92 && Math.abs(s.x - petXRef.current) < 13) { addCaught += 1; continue; }
        if (y >= 100) { addMissed += 1; continue; }
        next.push({ ...s, y });
      }
      snacksRef.current = next;
      setSnacks(next);
      if (addCaught > 0) {
        setCaught((c) => c + addCaught);
        setPopKey((k) => k + 1);
        setCheer(true);
      }
      if (addMissed > 0) setMissed((m) => m + addMissed);
    }, 40);
    const timerIv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { alive = false; window.clearTimeout(timer); clearInterval(fall); clearInterval(timerIv); };
  }, []);

  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(false), 480);
    return () => clearTimeout(t);
  }, [cheer, popKey]);

  useEffect(() => {
    if (missed >= 8 && !over) setOver(true);
  }, [missed, over]);

  useEffect(() => {
    if (over) {
      const t = setTimeout(() => onFinish(stateRef.current.caught), 900);
      return () => clearTimeout(t);
    }
  }, [over, onFinish]);

  const movePet = (clientX: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPetX(Math.max(8, Math.min(92, pct)));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-[var(--text)]">
        <span className="inline-flex items-center gap-1"><Candy className="h-4 w-4 text-[var(--accent)]" /> 接住 {caught}</span>
        <span className="inline-flex items-center gap-1">
          {[...Array(8)].map((_, i) => (
            <Heart key={i} className={`h-3.5 w-3.5 ${i < missed ? "text-[var(--border)]" : "text-[var(--accent)]"}`} fill="currentColor" />
          ))}
        </span>
        <span className="inline-flex items-center gap-1"><Timer className="h-4 w-4 text-[var(--peach)]" /> {timeLeft}s</span>
      </div>
      <div
        ref={boxRef}
        className="relative h-[340px] touch-none select-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#CDEBF7] to-[#FFF3DC] ring-1 ring-[var(--border)] dark:from-[#274b5c] dark:to-[#4a3a30]"
        onPointerMove={(e) => movePet(e.clientX)}
        onPointerDown={(e) => movePet(e.clientX)}
      >
        {snacks.map((s) => (
          <span key={s.id} className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, transform: "translate(-50%,-50%)" }}>
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <circle cx={13} cy={13} r={7} fill={SNACK_COLORS[s.kind]} stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
              <path d="M 6 13 L 1 8 M 6 13 L 1 18 M 20 13 L 25 8 M 20 13 L 25 18" stroke={SNACK_COLORS[s.kind]} strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        ))}
        {popKey > 0 && (
          <span key={popKey} className="score-pop text-base text-[var(--accent-strong)]" style={{ left: `${petX}%`, bottom: "104px" }} aria-hidden="true">+1</span>
        )}
        <div className={`absolute bottom-1 w-24 ${cheer ? "pet-bounce" : ""}`} style={{ left: `${petX}%`, transform: "translateX(-50%)" }}>
          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={over || cheer ? "happy" : "normal"} outfit={pet.outfit} />
        </div>
        {over && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <p className="font-display rounded-full bg-[var(--surface)] px-5 py-2 text-lg text-[var(--text)] shadow">接住 {caught} 个零食！</p>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--dim)]">手指或鼠标在画面里左右滑动，{pet.name}会跟着跑</p>
    </div>
  );
}

/* ---------------- Teaser wand ---------------- */

// Pounce calibration (2026-12-07 human-speed re-test): a parked wand used
// to re-trigger a pounce every 200ms charge cycle — a full 45s zero-input
// game scored 217 pounces in the browser, so the 20-coin line and the
// 50-pounce talent milestone meant nothing. Two feel-only tightenings:
// the pounce radius is 12 (was 13), and after each pounce the pet grabs
// the toy and plays with it for 650ms (13 ticks) before it will stalk
// again — a real cat does exactly this. A trajectory simulation of this
// exact logic (slow hand: 12–32 %/s drags, 0.3–1.4s dangles, forced
// fast-flick losses) then lands at ~41–45 pounces, and a perfectly
// parked wand at ~53: the coin line takes a full attentive round, and
// the 50 milestone needs near-flawless dangling. Settlement unchanged.
//
// Still-wand rule (2026-12-07 round 4): the parked-wand case above was
// still broken — the pet walked up to a wand nobody was holding and
// pounced it 52 times in a zero-input game, so the game still played
// itself. Now, a wand that has not moved for ~1.5s stops being
// interesting: the pet sits down and just watches it, no chasing, no
// charging, no pouncing. The moment the wand moves again, the hunt is
// back on. Radius, cooldown and settlement are untouched.
const POUNCE_RADIUS = 12;
const POUNCE_COOLDOWN_TICKS = 13;
const WAND_STILL_MS = 1500;

function TeaserGame({ pet, onFinish }: { pet: Pet; onFinish: (score: number) => void }) {
  const [wand, setWand] = useState({ x: 70, y: 30 });
  const [petPos, setPetPos] = useState({ x: 30, y: 62 });
  const [pounces, setPounces] = useState(0);
  const [pouncing, setPouncing] = useState(false);
  const [batting, setBatting] = useState(false);
  // True while the wand has sat still so long the pet lost interest and
  // is just sitting watching it (see WAND_STILL_MS).
  const [waiting, setWaiting] = useState(false);
  const waitingRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [over, setOver] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const [popPos, setPopPos] = useState({ x: 30, y: 62 });
  const boxRef = useRef<HTMLDivElement>(null);
  const wandRef = useRef(wand);
  wandRef.current = wand;
  const chargeRef = useRef(0);
  const cooldownRef = useRef(0);
  const doneRef = useRef(false);
  // Real-hand calibration: the wand's smoothed drag speed (% of the
  // arena per second) and when it last moved. A real hand dragging at
  // play speed moves far slower than an automated pointer that parks
  // on the pet — so the pounce now charges only while the wand is
  // genuinely slow or still (the "欲擒故纵" the game teaches): sweep
  // fast and wide and the pet can only chase, never pounce.
  const wandSpeedRef = useRef(0);
  const lastMoveRef = useRef({ x: wand.x, y: wand.y, t: 0 });

  useEffect(() => {
    const chase = setInterval(() => {
      if (doneRef.current) return;
      // Just pounced: the pet is busy batting the toy it caught. It stays
      // put and cannot stalk again until the moment passes.
      if (cooldownRef.current > 0) {
        cooldownRef.current -= 1;
        if (cooldownRef.current === 0) setBatting(false);
        return;
      }
      // A wand that has not moved for a beat counts as held still.
      if (Date.now() - lastMoveRef.current.t > 300) wandSpeedRef.current = 0;
      // Still-wand rule: a wand nobody has moved for ~1.5s is no longer
      // worth hunting. The pet sits and watches — it does not walk up
      // to it, does not charge, does not pounce — until the wand moves
      // again, which restarts the chase on this very tick.
      const wandStill = Date.now() - lastMoveRef.current.t > WAND_STILL_MS;
      if (wandStill !== waitingRef.current) {
        waitingRef.current = wandStill;
        setWaiting(wandStill);
      }
      if (wandStill) {
        chargeRef.current = 0;
        return;
      }
      setPetPos((p) => {
        const w = wandRef.current;
        const dx = w.x - p.x;
        const dy = (w.y + 16) - p.y;
        const dist = Math.hypot(dx, dy);
        const wandSlow = wandSpeedRef.current < 55;
        if (dist < POUNCE_RADIUS && wandSlow) {
          chargeRef.current += 1;
          if (chargeRef.current >= 4) {
            chargeRef.current = 0;
            cooldownRef.current = POUNCE_COOLDOWN_TICKS;
            setPounces((c) => c + 1);
            setPouncing(true);
            setBatting(true);
            setPopPos(p);
            setPopKey((k) => k + 1);
            setTimeout(() => setPouncing(false), 420);
          }
          return p;
        }
        chargeRef.current = Math.max(0, chargeRef.current - (dist < POUNCE_RADIUS ? 1 : 2));
        const step = Math.min(dist, 3.6);
        return { x: p.x + (dx / dist) * step, y: p.y + (dy / dist) * step };
      });
    }, 50);
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { doneRef.current = true; setOver(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { clearInterval(chase); clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (over) {
      const t = setTimeout(() => onFinish(pounces), 900);
      return () => clearTimeout(t);
    }
  }, [over, onFinish, pounces]);

  const moveWand = (clientX: number, clientY: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const next = {
      x: Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(4, Math.min(60, ((clientY - rect.top) / rect.height) * 100)),
    };
    const nowMs = Date.now();
    const last = lastMoveRef.current;
    const dt = Math.max(16, nowMs - last.t) / 1000;
    const inst = Math.hypot(next.x - last.x, next.y - last.y) / dt;
    // Smoothed, so one jittery flick does not read as a sprint — and a
    // real sprint does not read as a pause.
    wandSpeedRef.current = wandSpeedRef.current * 0.65 + inst * 0.35;
    lastMoveRef.current = { x: next.x, y: next.y, t: nowMs };
    setWand(next);
  };

  const isDog = pet.speciesId.startsWith("dog");
  const isRabbit = pet.speciesId.startsWith("rabbit");
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-[var(--text)]">
        <span className="inline-flex items-center gap-1"><Sparkles className="h-4 w-4 text-[var(--accent)]" /> 扑中 {pounces} 次</span>
        <span className="inline-flex items-center gap-1"><Timer className="h-4 w-4 text-[var(--peach)]" /> {timeLeft}s</span>
      </div>
      <div
        ref={boxRef}
        className="relative h-[340px] touch-none select-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#FDEBD3] to-[#FFF9EF] ring-1 ring-[var(--border)] dark:from-[#4a3428] dark:to-[#33242c]"
        onPointerMove={(e) => moveWand(e.clientX, e.clientY)}
        onPointerDown={(e) => moveWand(e.clientX, e.clientY)}
      >
        {/* pet */}
        <div className={`absolute w-24 ${pouncing ? "pet-bounce" : batting ? "pet-shake" : ""}`} style={{ left: `${petPos.x}%`, top: `${petPos.y}%`, transform: "translate(-50%,-50%)", transition: "left 50ms linear, top 50ms linear" }}>
          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={pouncing || batting ? "happy" : "normal"} outfit={pet.outfit} />
        </div>
        {/* still wand: the pet sits and watches, waiting for a wiggle */}
        {waiting && !over && (
          <div className="bubble-pop pointer-events-none absolute z-20" style={{ left: `${petPos.x}%`, top: `${petPos.y}%`, transform: "translate(-50%,-190%)" }} aria-hidden="true">
            <p className="whitespace-nowrap rounded-full bg-[var(--surface)]/95 px-3 py-1 text-xs font-semibold text-[var(--text)] shadow ring-1 ring-[var(--border)]">它坐着看呢，动一动棒子嘛</p>
          </div>
        )}
        {/* pounce feedback: heart burst + floating +1 at the pet */}
        {popKey > 0 && (
          <div key={`pop-${popKey}`} className="pointer-events-none absolute z-20 h-28 w-28" style={{ left: `${popPos.x}%`, top: `${popPos.y}%`, transform: "translate(-50%,-70%)" }} aria-hidden="true">
            <ParticleBurst burstKey={popKey} />
            <span className="score-pop left-1/2 top-0 text-base text-[var(--accent-strong)]">+1</span>
          </div>
        )}
        {/* wand / ball */}
        <div className="absolute z-10" style={{ left: `${wand.x}%`, top: `${wand.y}%`, transform: "translate(-50%,-50%)" }}>
          {isDog ? (
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx={22} cy={22} r={15} fill="#F2708A" /><path d="M 10 14 Q 22 24 34 12" stroke="#FFF" strokeWidth="4" fill="none" /><path d="M 12 32 Q 22 22 33 30" stroke="#FFF" strokeWidth="4" fill="none" /></svg>
          ) : isRabbit ? (
            <svg width="40" height="52" viewBox="0 0 40 52" aria-hidden="true"><path d="M 20 30 L 20 50" stroke="#B08968" strokeWidth="4" strokeLinecap="round" /><path d="M 20 28 Q 8 18 12 6 Q 20 2 22 12 Q 30 0 34 8 Q 34 20 20 28Z" fill="#8FBF9F" /></svg>
          ) : (
            <svg width="46" height="64" viewBox="0 0 46 64" aria-hidden="true">
              <path d="M 10 62 L 30 16" stroke="#B08968" strokeWidth="4" strokeLinecap="round" />
              <path d="M 32 4 Q 40 12 34 18 Q 44 16 42 26 Q 34 30 30 22 Q 24 28 20 20 Q 26 16 26 10 Q 28 2 32 4Z" fill="#F5B942" />
              <circle cx={31} cy={20} r={3.5} fill="#F2708A" />
            </svg>
          )}
        </div>
        {over && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30">
            <p className="font-display rounded-full bg-[var(--surface)] px-5 py-2 text-lg text-[var(--text)] shadow">扑中 {pounces} 次！</p>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--dim)]">
        {isDog ? "拖动小球逗它——慢下来停一停，它才扑得中；扑中后它会抱着球乐一小会儿。棒子不动，它就不想扑啦，动一动陪它玩" : isRabbit ? "拖动嫩叶子逗它——慢下来停一停，它才扑得中；扑中后它会抱着叶子乐一小会儿。棒子不动，它就不想扑啦，动一动陪它玩" : "拖动逗猫棒——欲擒故纵，慢下来它才扑得到；扑中后它会抱着玩具乐一小会儿。棒子不动，它就不想扑啦，动一动陪它玩"}
      </p>
    </div>
  );
}

/* ---------------- Cup shuffle ---------------- */

function CupsGame({ pet, onFinish }: { pet: Pet; onFinish: (score: number, wrongs: number) => void }) {
  const [slots, setSlots] = useState<number[]>([0, 1, 2]); // cupId -> slot index
  const [snackCup, setSnackCup] = useState(0);
  const [phase, setPhase] = useState<"show" | "shuffle" | "pick" | "reveal">("show");
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [over, setOver] = useState(false);
  const [swapMs, setSwapMs] = useState(540);
  const doneRef = useRef(false);
  const scoreRef = useRef(0);
  const wrongRef = useRef(0);
  const roundRef = useRef(0);

  const startRound = () => {
    // Shuffle pace ramps gently: early rounds swap slowly so new players
    // can follow with their eyes; later rounds get a little livelier.
    roundRef.current += 1;
    const round = roundRef.current;
    const intervalMs = round <= 2 ? 540 : round <= 4 ? 470 : 410;
    const swapsNeeded = round <= 2 ? 5 : round <= 4 ? 6 : 7;
    setSwapMs(intervalMs);
    const cup = Math.floor(Math.random() * 3);
    setSnackCup(cup);
    setSlots([0, 1, 2]);
    setPicked(null);
    setPhase("show");
    setTimeout(() => {
      if (doneRef.current) return;
      setPhase("shuffle");
      let swaps = 0;
      const iv = setInterval(() => {
        setSlots((cur) => {
          const next = [...cur] as number[];
          const a = Math.floor(Math.random() * 3);
          let b = Math.floor(Math.random() * 3);
          if (b === a) b = (a + 1) % 3;
          const cupA = next.indexOf(a);
          const cupB = next.indexOf(b);
          next[cupA] = b;
          next[cupB] = a;
          return next;
        });
        swaps += 1;
        if (swaps >= swapsNeeded) {
          clearInterval(iv);
          setPhase("pick");
        }
      }, intervalMs);
    }, 1100);
  };

  useEffect(() => {
    startRound();
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { doneRef.current = true; setOver(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (wrong >= 3 && !over) { doneRef.current = true; setOver(true); }
  }, [wrong, over]);

  useEffect(() => {
    if (over) {
      const t = setTimeout(() => onFinish(scoreRef.current, wrongRef.current), 900);
      return () => clearTimeout(t);
    }
  }, [over, onFinish]);

  const pick = (cupId: number) => {
    if (phase !== "pick" || doneRef.current) return;
    setPicked(cupId);
    setPhase("reveal");
    if (cupId === snackCup) {
      scoreRef.current += 1;
      setCorrect((c) => c + 1);
    } else {
      wrongRef.current += 1;
      setWrong((w) => w + 1);
    }
    setTimeout(() => { if (!doneRef.current) startRound(); }, 1300);
  };

  const revealedRight = phase === "reveal" && picked === snackCup;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-[var(--text)]">
        <span className="inline-flex items-center gap-1"><Sparkles className="h-4 w-4 text-[var(--accent)]" /> 猜中 {correct}</span>
        <span className="inline-flex items-center gap-1">
          {[...Array(3)].map((_, i) => (
            <Heart key={i} className={`h-3.5 w-3.5 ${i < wrong ? "text-[var(--border)]" : "text-[var(--accent)]"}`} fill="currentColor" />
          ))}
        </span>
        <span className="inline-flex items-center gap-1"><Timer className="h-4 w-4 text-[var(--peach)]" /> {timeLeft}s</span>
      </div>
      <div className="relative h-[300px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFF3DC] to-[#FFE9D2] ring-1 ring-[var(--border)] dark:from-[#4a3a30] dark:to-[#33242c]">
        <div className="mx-auto mt-3 w-24">
          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={revealedRight ? "happy" : "normal"} outfit={pet.outfit} />
        </div>
        <p className="mt-1 text-center text-sm font-semibold text-[var(--text)]">
          {phase === "show" ? "看好啦，零食在这里！" : phase === "shuffle" ? "杯子动起来咯，盯紧！" : phase === "pick" ? "零食在哪个杯子下面？" : revealedRight ? "猜中啦！好眼力！" : "再仔细看看哦——零食在这个杯子下面呢"}
        </p>
        <div className="relative mx-auto mt-2 h-28 w-full max-w-xs">
          {revealedRight && <ParticleBurst burstKey={correct} variant="stars" />}
          {[0, 1, 2].map((cupId) => {
            const slot = slots[cupId] ?? cupId;
            const lifted = phase === "show" && cupId === snackCup || (phase === "reveal" && (cupId === picked || cupId === snackCup));
            return (
              <button
                key={cupId}
                type="button"
                aria-label={`杯子 ${cupId + 1}`}
                disabled={phase !== "pick"}
                onClick={() => pick(cupId)}
                className="absolute top-0 h-24 w-20"
                style={{ left: `calc(${slot * 33.33}% + 6.66% - 2.5rem)`, transition: `left ${Math.max(300, swapMs - 40)}ms ease-in-out` }}
              >
                <span className="block transition-transform duration-500" style={{ transform: lifted ? "translateY(-34px)" : "translateY(0)" }}>
                  <svg viewBox="0 0 80 96" className={`w-full ${phase === "reveal" && cupId === snackCup ? "cup-pop" : ""}`} aria-hidden="true">
                    <path d="M 14 18 L 66 18 L 60 88 Q 40 94 20 88 Z" fill="#F2708A" stroke="#D14E6C" strokeWidth="2.5" />
                    <ellipse cx={40} cy={17} rx={26} ry={6} fill="#F78BA0" />
                    <circle cx={40} cy={48} r={9} fill="#FFF" opacity="0.85" />
                    <path d="M 40 43 L 41.8 47 L 46 47.2 L 42.8 49.8 L 43.8 53.8 L 40 51.4 L 36.2 53.8 L 37.2 49.8 L 34 47.2 L 38.2 47 Z" fill="#F5B942" />
                  </svg>
                </span>
                {(phase === "show" && cupId === snackCup) || (phase === "reveal" && cupId === snackCup) ? (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2">
                    <svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true"><circle cx={13} cy={13} r={7} fill="#F5B942" stroke="#FFF" strokeWidth="2" /><path d="M 6 13 L 1 8 M 6 13 L 1 18 M 20 13 L 25 8 M 20 13 L 25 18" stroke="#F5B942" strokeWidth="3" strokeLinecap="round" /></svg>
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {over && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <p className="font-display rounded-full bg-[var(--surface)] px-5 py-2 text-lg text-[var(--text)] shadow">猜中 {correct} 次！</p>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--dim)]">猜错 3 次或时间到就结束，猜中越多奖励越多</p>
    </div>
  );
}

/* ---------------- Play view ---------------- */

interface GameResultView {
  game: GameId;
  score: number;
  combo: number;
  coins: number;
  intimacy: number;
  capNotice: boolean;
  milestones: string[];
  find: { name: string; isNew: boolean } | null;
  stashed: string | null;
}

/* ---------------- Ball-catching contest ----------------
 *
 * The fourth game: balls are tossed down one after another, faster
 * than the snack rain, and the pet sprints left and right along the
 * floor to catch them. Every catch without a miss in between grows
 * the combo; a ball on the floor resets it. Thirty seconds, no lives,
 * no failure — the score is the catches, the combo rides along for a
 * small server-side bonus. */

interface Ball { id: number; x: number; y: number; speed: number; drift: number; color: number }
const BALL_COLORS = ["#F2708A", "#F5B942", "#7FB6CC", "#8FBF9F"];

function BallGame({ pet, onFinish }: { pet: Pet; onFinish: (score: number, combo: number) => void }) {
  const [petX, setPetX] = useState(50);
  const [balls, setBalls] = useState<Ball[]>([]);
  const [caught, setCaught] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [over, setOver] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const [cheer, setCheer] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const ballsRef = useRef<Ball[]>([]);
  const stateRef = useRef({ caught: 0, bestCombo: 0, over: false });
  stateRef.current = { caught, bestCombo, over };
  const petXRef = useRef(petX);
  petXRef.current = petX;

  useEffect(() => {
    let alive = true;
    let timer = 0;
    const spawnOne = () => {
      if (!alive) return;
      if (!stateRef.current.over) {
        idRef.current += 1;
        ballsRef.current = [...ballsRef.current.slice(-10), {
          id: idRef.current, x: 8 + Math.random() * 84, y: -6,
          speed: 2.6 + Math.random() * 1.7,
          drift: (Math.random() - 0.5) * 0.7,
          color: Math.floor(Math.random() * BALL_COLORS.length),
        }];
        setBalls(ballsRef.current);
        timer = window.setTimeout(spawnOne, 430);
      }
    };
    timer = window.setTimeout(spawnOne, 300);
    const fall = setInterval(() => {
      if (stateRef.current.over) return;
      const next: Ball[] = [];
      let addCaught = 0;
      let addMissed = 0;
      for (const b of ballsRef.current) {
        const y = b.y + b.speed;
        const x = Math.max(3, Math.min(97, b.x + b.drift));
        if (y > 74 && y < 92 && Math.abs(x - petXRef.current) < 13) { addCaught += 1; continue; }
        if (y >= 100) { addMissed += 1; continue; }
        next.push({ ...b, x, y });
      }
      ballsRef.current = next;
      setBalls(next);
      if (addCaught > 0) {
        setCaught((c) => c + addCaught);
        setCombo((cb) => {
          const ncb = cb + addCaught;
          setBestCombo((bc) => Math.max(bc, ncb));
          return ncb;
        });
        setPopKey((k) => k + 1);
        setCheer(true);
      }
      if (addMissed > 0) setCombo(0);
    }, 40);
    const timerIv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { alive = false; window.clearTimeout(timer); clearInterval(fall); clearInterval(timerIv); };
  }, []);

  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(false), 480);
    return () => clearTimeout(t);
  }, [cheer, popKey]);

  useEffect(() => {
    if (over) {
      const t = setTimeout(() => onFinish(stateRef.current.caught, stateRef.current.bestCombo), 900);
      return () => clearTimeout(t);
    }
  }, [over, onFinish]);

  const movePet = (clientX: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPetX(Math.max(8, Math.min(92, pct)));
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-[var(--text)]">
        <span className="inline-flex items-center gap-1"><CircleDot className="h-4 w-4 text-[var(--accent)]" /> 接住 {caught}</span>
        <span className={`inline-flex items-center gap-1 ${combo >= 3 ? "text-[var(--accent-strong)]" : "text-[var(--dim)]"}`} aria-live="polite">
          <Flame className="h-4 w-4" /> 连击 ×{combo}{bestCombo > 0 ? `（最高 ${bestCombo}）` : ""}
        </span>
        <span className="inline-flex items-center gap-1"><Timer className="h-4 w-4 text-[var(--peach)]" /> {timeLeft}s</span>
      </div>
      <div
        ref={boxRef}
        className="relative h-[340px] touch-none select-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#D8F0DC] to-[#FFF3DC] ring-1 ring-[var(--border)] dark:from-[#2c4a34] dark:to-[#4a3a30]"
        onPointerMove={(e) => movePet(e.clientX)}
        onPointerDown={(e) => movePet(e.clientX)}
      >
        {balls.map((b) => (
          <span key={b.id} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%`, transform: "translate(-50%,-50%)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx={12} cy={12} r={9} fill={BALL_COLORS[b.color]} stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
              <path d="M 4 8 Q 12 13 20 8 M 4 16 Q 12 11 20 16" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.8" />
            </svg>
          </span>
        ))}
        {popKey > 0 && (
          <span key={popKey} className="score-pop text-base text-[var(--accent-strong)]" style={{ left: `${petX}%`, bottom: "104px" }} aria-hidden="true">+1</span>
        )}
        <div className={`absolute bottom-1 w-24 ${cheer ? "pet-bounce" : ""}`} style={{ left: `${petX}%`, transform: "translateX(-50%)" }}>
          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={over || cheer ? "happy" : "normal"} outfit={pet.outfit} />
        </div>
        {over && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <p className="font-display rounded-full bg-[var(--surface)] px-5 py-2 text-lg text-[var(--text)] shadow">接住 {caught} 个球，最高连击 {bestCombo}！</p>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--dim)]">手指或鼠标在画面里左右滑动，{pet.name}会跟着飞奔——别让球落地，连击会断哦</p>
    </div>
  );
}

export function PlayView({
  state, onState, goHome,
}: {
  state: GameState;
  onState: (s: GameState) => void;
  goHome: () => void;
}) {
  const pet = state.pet as Pet;
  const [active, setActive] = useState<GameId | null>(null);
  const [runId, setRunId] = useState(0);
  const [howto, setHowto] = useState<GameId | null>(null);
  const [howtoStarts, setHowtoStarts] = useState(false);
  const [result, setResult] = useState<GameResultView | null>(null);

  const resultMut = useMutation({
    mutationFn: async (args: { game: GameId; score: number; wrongs?: number; combo?: number }) => api.gameResult(args),
    onSuccess: (r, vars) => {
      onState(r.state);
      setResult({
        game: vars.game, score: vars.score, combo: vars.combo ?? 0, coins: r.result.coins,
        intimacy: r.result.intimacy, capNotice: r.result.capNotice,
        milestones: r.result.milestones, find: r.result.find,
        stashed: r.result.stashed,
      });
    },
  });
  const mutateRef = useRef(resultMut.mutate);
  mutateRef.current = resultMut.mutate;
  // Settlement guard: one finished run settles exactly once. A game's
  // over-effect can re-fire if its parent re-renders mid-settlement, and a
  // second gameResult call would credit the coins and intimacy twice.
  const runIdRef = useRef(0);
  const settledRunRef = useRef("");
  const nextRun = () => {
    runIdRef.current += 1;
    setRunId(runIdRef.current);
  };
  const finishGame = useCallback((game: GameId, score: number, wrongs?: number, combo?: number) => {
    const key = `${game}:${runIdRef.current}`;
    if (settledRunRef.current === key) return;
    settledRunRef.current = key;
    mutateRef.current({ game, score, wrongs, combo });
  }, []);
  const finishCatch = useCallback((score: number) => finishGame("catch", score), [finishGame]);
  const finishTeaser = useCallback((score: number) => finishGame("teaser", score), [finishGame]);
  const finishCups = useCallback((score: number, wrongs: number) => finishGame("cups", score, wrongs), [finishGame]);
  const finishBall = useCallback((score: number, combo: number) => finishGame("ball", score, undefined, combo), [finishGame]);

  const startGame = (game: GameId) => {
    setResult(null);
    if (!howtoSeen(game)) {
      setHowto(game);
      setHowtoStarts(true);
      return;
    }
    nextRun();
    setActive(game);
  };

  const closeHowto = () => {
    if (!howto) return;
    markHowtoSeen(howto);
    const shouldStart = howtoStarts;
    const game = howto;
    setHowto(null);
    setHowtoStarts(false);
    if (shouldStart) {
      nextRun();
      setActive(game);
    }
  };

  if (pet.sleeping) {
    return (
      <div className="mx-auto max-w-md px-4 pb-6 pt-10 text-center">
        <div className="mx-auto w-44"><PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="sleeping" outfit={pet.outfit} /></div>
        <p className="font-display mt-2 text-xl text-[var(--text)]">{pet.name}正在睡大觉</p>
        <p className="mt-1 text-sm text-[var(--dim)]">梦里也在玩呢。等它睡醒，再陪它疯一场吧。</p>
        <PrimaryButton className="mt-4" onClick={goHome}>回小窝看看它</PrimaryButton>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-6 pt-4">
      <h1 className="font-display text-2xl text-[var(--text)]">一起玩</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">陪{pet.name}玩游戏，能赢骨头币，还能变得更亲近。</p>

      {active === null && !result && (
        <div className="mt-4 space-y-3">
          {GAME_INFO.map((g) => (
            <div key={g.id} className="flex w-full items-start gap-2 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
              <button type="button" onClick={() => startGame(g.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left transition active:scale-[0.98]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-alt)]">
                  <g.icon className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="font-display block text-lg text-[var(--text)]">{g.name}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[var(--dim)]">{g.desc}</span>
                </span>
              </button>
              <button
                type="button"
                aria-label={`${g.name}玩法说明`}
                onClick={() => { setHowto(g.id); setHowtoStarts(false); }}
                className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-1.5 text-xs font-semibold text-[var(--dim)] transition active:scale-95"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" /> 玩法
              </button>
            </div>
          ))}
          <div className="mx-auto w-40 pt-1">
            <div className="pet-bounce"><PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} /></div>
            <p className="text-center text-sm text-[var(--dim)]">{pet.name}已经等不及啦，选一个吧！</p>
          </div>
        </div>
      )}

      {active !== null && !result && (
        <div className="mt-4">
          {active === "catch" && <CatchGame key={`catch-${runId}`} pet={pet} onFinish={finishCatch} />}
          {active === "teaser" && <TeaserGame key={`teaser-${runId}`} pet={pet} onFinish={finishTeaser} />}
          {active === "cups" && <CupsGame key={`cups-${runId}`} pet={pet} onFinish={finishCups} />}
          {active === "ball" && <BallGame key={`ball-${runId}`} pet={pet} onFinish={finishBall} />}
          <button type="button" onClick={() => setActive(null)} className="mt-3 min-h-10 w-full rounded-full bg-[var(--surface)] py-2 text-sm font-semibold text-[var(--dim)] ring-1 ring-[var(--border)]">
            先不玩了（本局不结算）
          </button>
        </div>
      )}

      {result && (
        <div className="fade-up mt-6 rounded-3xl bg-[var(--surface)] p-5 text-center shadow-sm ring-1 ring-[var(--border)]">
          <div className="relative mx-auto w-36">
            <div className="pet-bounce" style={{ animationIterationCount: 3 }}>
              <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} pace="lively" />
            </div>
            <ParticleBurst burstKey={1} />
          </div>
          <p className="font-display mt-1 text-xl text-[var(--text)]">玩得开心！</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-4 py-1.5 font-bold text-[var(--text)]">
            {scoreLabel(result.game, result.score)}{result.game === "ball" && result.combo > 0 ? ` · 最高连击 ${result.combo}` : ""} · <Bone className="h-4 w-4 text-[var(--coin)]" /> +{result.coins} 骨头币 · 亲密度 +{result.intimacy}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">{petAfterLine(result.game, result.score, pet.name)}</p>
          {result.milestones.map((m) => (
            <p key={m} className="fade-up mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full bg-[var(--coin)]/20 px-4 py-2 text-sm font-semibold text-[var(--text)] ring-1 ring-[var(--coin)]/60" role="status">
              <Medal className="h-4 w-4 shrink-0 text-[var(--coin)]" aria-hidden="true" />
              里程碑达成 · {m}，已经记进纪念册啦
            </p>
          ))}
          {result.capNotice && (
            <p className="fade-up mx-auto mt-3 max-w-xs rounded-2xl bg-[var(--surface-alt)] px-4 py-2.5 text-sm leading-relaxed text-[var(--text)] ring-1 ring-[var(--border)]" role="status">
              今天已经玩得够多啦，{pet.name}也想歇一歇，明天再来玩哦。游戏照样能玩，亲密度也照样涨，只是今天的骨头币先攒到这里啦。
            </p>
          )}
          {result.find && (
            <p className="fade-up mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-semibold text-[var(--text)] ring-1 ring-[var(--border)]" role="status">
              <Gift className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              {result.find.isNew
                ? `${pet.name}送了你${result.find.name}，收进小发现图鉴啦`
                : `${pet.name}又找到一个${result.find.name}，送给你啦`}
            </p>
          )}
          {result.stashed && (
            <p className="fade-up mx-auto mt-3 max-w-xs rounded-2xl bg-[var(--surface-alt)] px-4 py-2.5 text-sm leading-relaxed text-[var(--text)] ring-1 ring-[var(--border)]" role="status">
              咦——{pet.name}趁你不注意，把{result.stashed}叼回秘密小窝藏起来啦！回小窝打开「失物招领」，看看它的小宝藏吧。
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <PrimaryButton
              className="flex-1"
              onClick={() => { const g = result.game; setResult(null); nextRun(); setActive(g); }}
            >
              再玩一次
            </PrimaryButton>
            <button type="button" onClick={goHome} className="min-h-11 flex-1 rounded-full bg-[var(--surface-alt)] py-2.5 font-display text-[var(--text)] transition active:scale-95">
              回小窝
            </button>
          </div>
          <button type="button" onClick={() => { setResult(null); setActive(null); }} className="mt-2 min-h-9 w-full py-1.5 text-sm font-semibold text-[var(--dim)]">
            换个游戏
          </button>
        </div>
      )}

      {howto && (
        <HowtoOverlay game={howto} petName={pet.name} startLabel={howtoStarts} onClose={closeHowto} />
      )}
    </div>
  );
}
