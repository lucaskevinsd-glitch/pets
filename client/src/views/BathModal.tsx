import { useEffect, useRef, useState } from "react";
import type * as React from "react";
import { Sparkles, X } from "lucide-react";
import type { Pet } from "../lib";
import { PetSvg } from "../PetSvg";
import { ParticleBurst, PrimaryButton } from "../ui";

interface BubbleDot { id: number; x: number; y: number; r: number }

interface Splash { id: number; x: number; y: number; text: string }

const NEED = 12;

/** Tiny floating words that pop out with each burst bubble. */
const SPLASH_TEXTS = ["啪！", "噗——", "好凉快～", "泡泡破啦", "沙沙沙"];

/** Droplet flight directions for one splash (CSS px offsets). */
const SPLASH_DROPS: { dx: number; dy: number; size: number; delay: number }[] = [
  { dx: -16, dy: -18, size: 7, delay: 0 },
  { dx: 14, dy: -22, size: 6, delay: 0.03 },
  { dx: -6, dy: -28, size: 5, delay: 0.06 },
  { dx: 20, dy: -8, size: 5, delay: 0.02 },
  { dx: -22, dy: -6, size: 6, delay: 0.05 },
];

export function BathModal({
  pet, onClose, onFinish, finishing,
}: {
  pet: Pet;
  onClose: () => void;
  onFinish: (bubbles: number) => void;
  finishing: boolean;
}) {
  const [popped, setPopped] = useState(0);
  const [dots, setDots] = useState<BubbleDot[]>([]);
  const [splashes, setSplashes] = useState<Splash[]>([]);
  const idRef = useRef(0);
  const splashRef = useRef(0);

  /** Pops one bubble: it leaves the field at once (so it can never be
   *  counted twice) and bursts into droplets with a tiny floating word. */
  const popBubble = (d: BubbleDot) => {
    setDots((cur) => cur.filter((x) => x.id !== d.id));
    setPopped((c) => c + 1);
    splashRef.current += 1;
    const splash: Splash = {
      id: splashRef.current,
      x: d.x, y: d.y,
      text: SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)] as string,
    };
    setSplashes((cur) => [...cur, splash]);
    setTimeout(() => {
      setSplashes((cur) => cur.filter((x) => x.id !== splash.id));
    }, 850);
  };

  useEffect(() => {
    const spawn = () => {
      setDots((cur) => {
        if (cur.length >= 7) return cur;
        idRef.current += 1;
        return [...cur, {
          id: idRef.current,
          x: 8 + Math.random() * 80,
          y: 15 + Math.random() * 65,
          r: 16 + Math.random() * 20,
        }];
      });
    };
    spawn(); spawn(); spawn();
    const t = setInterval(spawn, 650);
    return () => clearInterval(t);
  }, []);

  const isSand = pet.speciesId === "chinchilla-grey";
  const isFish = pet.speciesId === "goldfish-red";
  const expr = popped >= NEED ? "happy" : popped >= 5 ? "normal" : "dirty";
  const petLine = isSand
    ? popped >= NEED
      ? "沙浴滚完啦！蓬松松，香香的——这才是龙猫的洗澡方式。"
      : popped >= 5
        ? "唔……在沙子里打滚，好像……还挺舒服的。"
        : "先说好哦，我只滚沙子，绝不沾水。"
    : isFish
      ? popped >= NEED
        ? "新水好清亮！我游起来都轻快啦。"
        : popped >= 5
          ? "水一点点变清亮，我的鳞片在发光……"
          : "换水要轻轻的哦，我先躲到城堡后面等一等。"
      : popped >= NEED
        ? "泡泡浴好舒服……我现在是全世界最香的小可爱！"
        : popped >= 5
          ? "唔……好像，还挺舒服的。再多一点泡泡嘛。"
          : "等、等一下！说好只洗一小会儿的……";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4" role="dialog" aria-label={isSand ? "沙浴" : "洗澡"}>
      <div className="fade-up w-full max-w-md rounded-t-3xl bg-[var(--surface)] p-4 pb-6 shadow-xl sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-[var(--text)]">{isSand ? "火山灰沙浴时间" : isFish ? "给鱼缸换清水" : "泡泡浴时间"}</h2>
          <button type="button" onClick={onClose} aria-label="先不洗了" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--dim)]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">{isSand ? "龙猫不能沾水洗澡哦——它的毛太密，沾水难干容易着凉。点一点沙粒，帮它在火山灰沙盆里滚满 " + NEED + " 下，滚得蓬蓬松松。" : isFish ? "点一点飘上来的小气泡，帮它把鱼缸水换得清清亮亮，一共 " + NEED + " 下。" : "点一点冒出来的泡泡，帮它搓出 " + NEED + " 个泡泡，洗得香香的。"}</p>

        <div className="relative mt-3 overflow-hidden rounded-3xl bg-gradient-to-b from-[#BDE3F2] to-[#E8F6FB] dark:from-[#274b5c] dark:to-[#1d3542]">
          <div className="relative mx-auto w-52 pt-2">
            <div className={popped >= NEED ? "pet-bounce" : "pet-shake"} style={popped >= NEED || popped >= 5 ? undefined : { animationDuration: "0.9s" }}>
              <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={expr} outfit={pet.outfit} />
            </div>
            <ParticleBurst burstKey={popped >= NEED ? 1 : 0} />
            {/* clean-and-shiny sparkles once the bath is done */}
            {popped >= NEED && (
              <>
                <Sparkles className="twinkle absolute -left-3 top-6 h-6 w-6 text-[#F5B942]" aria-hidden="true" />
                <Sparkles className="twinkle absolute -right-2 top-14 h-5 w-5 text-[#F2708A]" style={{ animationDelay: "0.5s" }} aria-hidden="true" />
                <Sparkles className="twinkle absolute left-6 top-2 h-4 w-4 text-[#7FB6CC]" style={{ animationDelay: "1s" }} aria-hidden="true" />
              </>
            )}
          </div>
          {/* tub */}
          <div className="relative mx-6 -mt-9 mb-3 h-14 rounded-b-[2.5rem] rounded-t-xl bg-[#FFF] shadow-inner ring-2 ring-[#D8EDF5]">
            <div className="absolute -top-2 left-0 right-0 flex justify-center gap-1">
              {[...Array(9)].map((_, i) => (
                <span key={i} className="h-4 w-6 rounded-full bg-white ring-1 ring-[#D8EDF5]" />
              ))}
            </div>
          </div>
          {/* floating bubbles to pop */}
          {dots.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-label="戳泡泡"
              onClick={() => popBubble(d)}
              className="bubble-pop absolute rounded-full bg-[#BFE3F2]/55 shadow-md ring-2 ring-[#7FB6CC]/85 backdrop-blur-[1px] transition active:scale-75"
              style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.r, height: d.r }}
            />
          ))}
          {/* splash bursts where bubbles popped */}
          {splashes.map((s) => (
            <div key={s.id} className="pointer-events-none absolute z-20" style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-hidden="true">
              {SPLASH_DROPS.map((drop, i) => (
                <span
                  key={i}
                  className="splash-dot bg-[#BDE3F2] ring-1 ring-white/80"
                  style={{
                    width: drop.size, height: drop.size,
                    animationDelay: `${drop.delay}s`,
                    "--sx": `${drop.dx}px`,
                    "--sy": `${drop.dy}px`,
                  } as React.CSSProperties}
                />
              ))}
              <span className="splash-text font-display whitespace-nowrap text-xs font-bold text-[#4A90B5]">{s.text}</span>
            </div>
          ))}
        </div>

        <p className="mt-2 text-center text-sm text-[var(--text)]">{petLine}</p>
        {popped >= NEED && (
          <p className="fade-up mt-1 text-center text-sm font-semibold text-[var(--accent-strong)]">
            干干净净，闪闪发亮——这一澡洗得太值啦，你是最棒的搓澡师傅！
          </p>
        )}
        <div className="mt-2 flex items-center gap-2">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
            <div className="h-full rounded-full bg-[#7FB6CC] transition-all" style={{ width: `${Math.min(100, (popped / NEED) * 100)}%` }} />
          </div>
          <span className="text-sm font-semibold text-[var(--text)]">{popped}/{NEED}</span>
        </div>
        <PrimaryButton className="mt-3 w-full" disabled={popped < NEED || finishing} onClick={() => onFinish(popped)}>
          {popped >= NEED ? (isSand ? "滚好啦，蓬松出浴" : isFish ? "换好啦，水清鱼亮" : "洗好啦，香香出浴") : `还差 ${NEED - popped} ${isSand ? "下沙浴" : "个泡泡"}`}
        </PrimaryButton>
      </div>
    </div>
  );
}
