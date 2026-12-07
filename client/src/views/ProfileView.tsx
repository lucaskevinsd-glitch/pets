import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
Award, Bell, BookOpenText, Bookmark, Cake, CalendarHeart, Camera, Check, Circle, CircleDot, Cloud, Clover, Compass,
Dog, Droplets, Feather, Fish, Flower2, Gem, GraduationCap, Heart, HeartPulse, HelpCircle,
Images, Leaf, Lock, Mail, Medal, Moon, Music, Palette, PawPrint, Pencil, Play, Ribbon, Save, Scale, Shell, Shirt,
Sparkles, Star, UtensilsCrossed, Volume2, Zap, type LucideIcon,
} from "lucide-react";
import { api } from "../api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import { formatDate, formatDateTime, STAGE_LABEL, STAGE_NEXT, type Catalog, type GameState, type Pet } from "../lib";
import { PetSvg, type PetExpression } from "../PetSvg";
import { isMuted, musicAudible, setMusicEnabled, setSfxEnabled, sfx, sfxAudible } from "../sound";
import { SectionTitle, StatBar } from "../ui";
import { ShareCardModal } from "./ShareCard";
import { FRAME_STYLE, PHOTO_POSES, PhotoModal, type PhotoFrame, type PhotoPose } from "./PhotoModal";

const FIELDS = actionFields<typeof Actions>();

const TALENT_ANIM: Record<string, { anim: string; expr: PetExpression; paw?: boolean; note?: string }> = {
  handshake: { anim: "", expr: "happy", paw: true },
  spin: { anim: "pet-spin", expr: "happy" },
  roll: { anim: "pet-roll", expr: "love" },
  sing: { anim: "pet-bounce", expr: "happy", note: "♪" },
};

const ALBUM_KIND_LABEL: Record<string, string> = {
  adopt: "领养日", first: "第一次", stage: "成长", title: "称号", level: "亲密度", days: "纪念日", talent: "才艺", find: "小发现", recipe: "喜好配方",
  gift: "访客礼物", visitor: "老朋友", milestone: "里程碑", weekly: "每周小目标", vet: "健康小本本",
  wish: "实现心愿", achievement: "成就", photo: "照片",
};

/** Album kinds that belong to the golden milestone section: the new
 *  "milestone" kind plus the legacy milestone kinds older saves hold. */
const MILESTONE_KINDS = ["milestone", "days", "level", "stage", "title"];

const TREASURE_ICONS: Record<string, LucideIcon> = {
  leaf: Leaf, feather: Feather, pebble: Gem, button: CircleDot, drawing: Palette,
  shell: Shell, clover: Clover, star: Star, flower: Flower2, bell: Bell,
  fishbone: Fish, moonpillow: Moon, medal: Medal,
  giftbutton: CircleDot, giftpebble: Gem, giftbookmark: Bookmark, giftcard: Palette, giftfeather: Feather,
  badge: Award, letter: Mail, goldjar: Star, leash: Dog,
  cloud: Cloud, plate: UtensilsCrossed, letter2: Mail, ball: Circle, ribbon: Ribbon,
  moon2: Moon, shell2: Shell, bookmark2: Bookmark, bubble: Sparkles, pawprint2: PawPrint,
  furball: Cloud,
  furcloud: Cloud, walkleaf: Leaf, storybook: BookOpenText, dreamstar: Star, snackmenu: Cake, raindrop: Droplets,
};

function statusLine(pet: Pet): string {
  if (pet.sick) return "现在的状态：有一点小感冒，正在被温水和小药丸好好照顾着。";
  if (pet.sleeping) return "现在的状态：正睡得香，梦里大概有好吃的。";
  if (pet.hunger < 35) return "现在的状态：肚子有点饿，正眼巴巴地看着食盆。";
  if (pet.clean < 35) return "现在的状态：身上有点灰扑扑的，想洗个香香的澡。";
  if (pet.energy < 30) return "现在的状态：困得直点头，想你哄它睡一会儿。";
  if (pet.mood >= 85) return "现在的状态：心情像今天的太阳，亮晶晶的。";
  return "现在的状态：吃饱喝足，正等你陪它玩呢。";
}

export function ProfileView({
  state, catalog, onState,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
}) {
  const pet = state.pet as Pet;
  const info = catalog.species.find((s) => s.id === pet.speciesId);
  const favFood = catalog.foods.find((f) => f.id === info?.favFood);
  const outfitNames = (["hat", "scarf", "collar", "bow", "body"] as const)
    .map((slot) => {
      const id = pet.outfit[slot];
      return id ? catalog.decor.find((d) => d.id === id)?.name : null;
    })
    .filter((n): n is string => Boolean(n));
  const daysFloat = (Date.now() - pet.adoptedAt) / 86400000;
  const daysToNextStage = pet.stage === "baby"
    ? Math.max(1, Math.ceil(3 - daysFloat))
    : pet.stage === "juvenile"
      ? Math.max(1, Math.ceil(7 - daysFloat))
      : null;
  const STAGE_ORDER: Pet["stage"][] = ["baby", "juvenile", "adult"];
  const STAGE_DAY_HINT: Record<Pet["stage"], string> = {
    baby: "第 1–3 天", juvenile: "第 4–7 天", adult: "第 8 天起",
  };
  const stageIndex = STAGE_ORDER.indexOf(pet.stage);
  const [tab, setTab] = useState<"album" | "diary">("album");
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(pet.name);
  const [nameError, setNameError] = useState("");
  const [editingMsg, setEditingMsg] = useState(false);
  const [msgDraft, setMsgDraft] = useState(pet.message);
  const [editingBirthday, setEditingBirthday] = useState(false);
  const [bMonth, setBMonth] = useState(pet.birthday ? pet.birthday.slice(0, 2) : "");
  const [bDay, setBDay] = useState(pet.birthday ? pet.birthday.slice(3, 5) : "");
  const [performing, setPerforming] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [showCard, setShowCard] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  // Sound preferences: music and effects are separate switches here;
  // the home header's speaker button mutes both at once. The switches
  // show whether each sound can actually be heard right now (its own
  // preference AND not master-muted) — the very state the speaker
  // button speaks for — so the two controls never disagree. After
  // every toggle both switches re-read that shared state, because
  // turning one sound on also lifts the master mute for the other.
  const [musicOn, setMusicOn] = useState(() => musicAudible());
  const [sfxOn, setSfxOn] = useState(() => sfxAudible());
  const [muted, setMuted] = useState(() => isMuted());
  const refreshSound = () => {
    setMusicOn(musicAudible());
    setSfxOn(sfxAudible());
    setMuted(isMuted());
  };
  // Photo-booth snapshots live in their own 相册 section of the album;
  // the general keepsake list below skips them so nothing shows twice.
  const photos = state.album.filter((a) => a.kind === "photo");
  // The "第一次…" timeline reads the album's first-time keepsakes,
  // oldest first — each one happened exactly once, by construction.
  const firsts = state.album
    .filter((a) => a.kind === "first")
    .slice()
    .sort((a, b) => a.at - b.at);
  // Golden milestones get their own section at the top of the album;
  // the general list below skips them so nothing shows twice.
  const milestones = state.album.filter((a) => MILESTONE_KINDS.includes(a.kind));
  const albumRest = state.album.filter((a) => !MILESTONE_KINDS.includes(a.kind) && a.kind !== "photo");

  const renameMut = useMutation({
    mutationFn: async (name: string) => api.renamePet({ name }),
    onSuccess: (r) => { onState(r.state); setEditingName(false); },
    onError: (e) => setNameError((e as Error).message),
  });
  const msgMut = useMutation({
    mutationFn: async (message: string) => api.updateMessage({ message }),
    onSuccess: (r) => { onState(r.state); setEditingMsg(false); },
  });
  const birthdayMut = useMutation({
    mutationFn: async (birthday: string | null) => api.setBirthday({ birthday }),
    onSuccess: (r) => { onState(r.state); setEditingBirthday(false); setNotice("生日记好啦，到那天小窝会为它庆祝。"); setTimeout(() => setNotice(""), 3000); },
    onError: (e) => { setNotice((e as Error).message); setTimeout(() => setNotice(""), 3000); },
  });
  const learnMut = useMutation({
    mutationFn: async (talentId: string) => api.learnTalent({ talentId }),
    onSuccess: (r) => { onState(r.state); setNotice("学会啦！纪念册里已经记下了这一天。"); setTimeout(() => setNotice(""), 3000); },
    onError: (e) => { setNotice((e as Error).message); setTimeout(() => setNotice(""), 3000); },
  });

  const perf = performing ? TALENT_ANIM[performing] : undefined;

  return (
    <div className="mx-auto max-w-md px-4 pb-6 pt-4">
      <h1 className="font-display text-2xl text-[var(--text)]">我的宠物</h1>

      {/* stage + identity */}
      <div className="mt-3 rounded-[2rem] bg-gradient-to-b from-[var(--surface-alt)] to-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="relative mx-auto w-52">
          <div className={perf?.anim ?? ""} key={performing ?? "idle"}>
            <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={perf?.expr ?? (pet.sick ? "sick" : "normal")} outfit={pet.outfit} showPaw={perf?.paw} bandaid={pet.bandaid} />
          </div>
          {perf?.note && <span className="note-float absolute right-2 top-2 text-3xl text-[var(--accent)]" aria-hidden="true">♪</span>}
          {perf?.note && <span className="note-float absolute right-10 top-8 text-2xl text-[var(--peach)]" style={{ animationDelay: "0.4s" }} aria-hidden="true">♫</span>}
        </div>
        <div className="mt-1 flex items-center justify-center gap-2">
          {editingName ? (
            <span className="flex items-center gap-2">
              <input
                aria-label="新名字"
                {...FIELDS.renamePet.name}
                value={nameDraft}
                onChange={(e) => { setNameDraft(e.target.value); setNameError(""); }}
                className="w-32 rounded-xl bg-[var(--bg)] px-3 py-1.5 text-center text-lg font-bold text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
              <button type="button" aria-label="保存名字" onClick={() => {
                if (!nameDraft.trim()) { setNameError("名字不能为空哦"); return; }
                renameMut.mutate(nameDraft.trim());
              }} className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                <Save className="h-4 w-4" />
              </button>
            </span>
          ) : (
            <>
              <span className="font-display text-2xl text-[var(--text)]">{pet.name}</span>
              <button type="button" aria-label="改名" onClick={() => { setNameDraft(pet.name); setEditingName(true); }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]">
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
        {nameError && <p className="text-center text-sm text-[var(--accent-strong)]">{nameError}</p>}
        <p className="mt-1.5 flex justify-center">
          <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent-strong)] ring-1 ring-[var(--accent)]/40">
            性格 · {pet.personality}
          </span>
        </p>
        <p className="mt-1 text-center text-sm text-[var(--dim)]">
          {info?.breed} · {info?.tags.join(" · ")} · {STAGE_LABEL[pet.stage]}
        </p>
        <p className="mt-1.5 text-center text-sm font-medium text-[var(--accent-strong)]">{statusLine(pet)}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[var(--surface)] px-2 py-2 ring-1 ring-[var(--border)]">
            <p className="flex items-center justify-center gap-1 text-[11px] text-[var(--dim)]"><CalendarHeart className="h-3.5 w-3.5" /> 陪伴天数</p>
            <p className="font-display text-lg text-[var(--text)]">第 {pet.daysTogether} 天</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface)] px-2 py-2 ring-1 ring-[var(--border)]">
            <p className="flex items-center justify-center gap-1 text-[11px] text-[var(--dim)]"><Heart className="h-3.5 w-3.5" /> 亲密度</p>
            <p className="font-display text-lg text-[var(--text)]">Lv{pet.intimacyLevel}</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface)] px-2 py-2 ring-1 ring-[var(--border)]">
            <p className="flex items-center justify-center gap-1 text-[11px] text-[var(--dim)]"><Scale className="h-3.5 w-3.5" /> 体重</p>
            <p className="font-display text-lg text-[var(--text)]">{pet.weightKg.toFixed(1)} kg</p>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <div>
            <div className="mb-1 flex justify-between text-xs text-[var(--dim)]">
              <span>亲密度 Lv{pet.intimacyLevel}{pet.nextLevelXp !== null ? ` → Lv${pet.intimacyLevel + 1}` : "（满级啦）"}</span>
              <span>{pet.intimacyXp}{pet.nextLevelXp !== null ? ` / ${pet.nextLevelXp}` : ""} 点</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface)] ring-1 ring-[var(--border)]">
              <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pet.levelProgress * 100}%` }} />
            </div>
          </div>
          {/* 成长之路: the three growth stages as a little journey —
              stages already lived get a check, the current stage glows,
              and the next one is previewed with its countdown (or, for
              an adult, the "already a big kid" line). The stage name
              and the earned growth title are shown together here. */}
          <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--dim)]">成长之路</span>
              <span className="min-w-0 text-right text-xs font-semibold text-[var(--accent-strong)]">
                {STAGE_LABEL[pet.stage]}
                {pet.title ? ` · 称号「${pet.title.name}」` : ""}
              </span>
            </div>
            <div className="relative mt-3 flex items-start" aria-label={`成长阶段：现在是${STAGE_LABEL[pet.stage]}`}>
              <div className="absolute left-[16.6%] right-[16.6%] top-4 h-1 -translate-y-1/2 rounded-full bg-[var(--surface-alt)]" aria-hidden="true">
                <div className="h-full rounded-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${stageIndex * 50}%` }} />
              </div>
              {STAGE_ORDER.map((s, i) => {
                const doneStage = i < stageIndex;
                const current = i === stageIndex;
                return (
                  <div key={s} className="relative z-10 flex flex-1 flex-col items-center gap-1 text-center">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ring-2 ${
                      current
                        ? "scale-110 bg-[var(--accent)] text-white ring-[var(--accent)]/40"
                        : doneStage
                          ? "bg-[var(--sage)] text-white ring-[var(--sage)]/40"
                          : "bg-[var(--surface-alt)] text-[var(--dim)] ring-[var(--border)]"
                    }`} aria-hidden="true">
                      {doneStage ? <Check className="h-4 w-4" /> : <PawPrint className="h-4 w-4" />}
                    </span>
                    <span className={`text-xs ${
                      current ? "font-bold text-[var(--accent-strong)]"
                        : doneStage ? "font-semibold text-[var(--text)]"
                          : "text-[var(--dim)]"
                    }`}>
                      {STAGE_LABEL[s]}{current ? " · 现在" : ""}
                    </span>
                    <span className="text-[10px] leading-none text-[var(--dim)]">{STAGE_DAY_HINT[s]}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2.5 text-center text-xs leading-relaxed text-[var(--text)]">
              {daysToNextStage !== null
                ? `再过 ${daysToNextStage} 天，${pet.name}就长大到${STAGE_NEXT[pet.stage]}啦`
                : "已经是大孩子啦——不过在你心里，它永远是那个小家伙。"}
            </p>
            {pet.stage !== "adult" && (
              <div className="mt-2">
                <div className="mb-1 flex justify-between text-[11px] text-[var(--dim)]">
                  <span>{STAGE_LABEL[pet.stage]}的进度</span>
                  <span>{pet.daysTogether === 1
                    ? `今天刚回家 · ${STAGE_LABEL[pet.stage]}第 1 天`
                    : `${Math.round(pet.stageProgress * 100)}%`}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                  <div className="h-full rounded-full bg-[var(--sage)] transition-all" style={{ width: `${pet.stageProgress * 100}%` }} />
                </div>
                {pet.daysTogether === 1 && (
                  <p className="mt-1 text-[11px] text-[var(--dim)]">刚到家，慢慢长大哦——每一天的陪伴，都会算数。</p>
                )}
              </div>
            )}
          </div>
        </div>
        {pet.title ? (
          <div className="mt-3 flex items-start gap-3 rounded-2xl bg-[var(--surface)] px-3 py-2.5 ring-1 ring-[var(--border)]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--coin)]/20 text-[var(--coin)] ring-1 ring-[var(--coin)]/60" aria-hidden="true">
              <Award className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[var(--dim)]">成长称号</p>
              <p className="font-display text-lg leading-snug text-[var(--text)]">「{pet.title.name}」</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{pet.title.reason}</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-2xl bg-[var(--surface)] px-3 py-2 text-center text-xs leading-relaxed text-[var(--dim)] ring-1 ring-[var(--border)]">
            下一次长大时，会根据你平时的照料方式，给{pet.name}颁发一个专属称号哦
          </p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setShowCard(true)}
            aria-label={`给${pet.name}做一张分享卡`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 font-display text-base text-white shadow transition active:scale-95"
          >
            <Camera className="h-5 w-5" aria-hidden="true" /> 做张分享卡
          </button>
          <button
            type="button"
            onClick={() => setShowPhoto(true)}
            aria-label={`给${pet.name}拍照`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--surface)] px-4 py-2.5 font-display text-base text-[var(--accent-strong)] shadow-sm ring-1 ring-[var(--accent)]/50 transition active:scale-95"
          >
            <Images className="h-5 w-5" aria-hidden="true" /> 给它拍照
          </button>
        </div>
      </div>

      {/* sound settings — music and effects, each with its own switch */}
      <div className="mt-4 rounded-[2rem] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <p className="flex items-center gap-2 font-display text-lg text-[var(--text)]">
          <Music className="h-5 w-5 text-[var(--accent-strong)]" aria-hidden="true" /> 小窝的声音
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          轻轻的和弦、一点雨声和偶尔的风铃，会陪{pet.name}一起等你回家。想安静的时候，随时关掉就好。
        </p>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text)]">背景音乐</p>
              <p className="text-xs text-[var(--dim)]">和弦、雨声和风铃，慢慢轮换着播</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={musicOn}
              aria-label="背景音乐开关"
              onClick={() => { setMusicEnabled(!musicOn); refreshSound(); }}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${musicOn ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${musicOn ? "left-7" : "left-1"}`} aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
                <Volume2 className="h-4 w-4 text-[var(--dim)]" aria-hidden="true" /> 互动音效
              </p>
              <p className="text-xs text-[var(--dim)]">喂食、洗澡、玩耍时的小小声音</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={sfxOn}
              aria-label="互动音效开关"
              onClick={() => { const next = !sfxOn; setSfxEnabled(next); refreshSound(); if (next) sfx.pop(); }}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${sfxOn ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${sfxOn ? "left-7" : "left-1"}`} aria-hidden="true" />
            </button>
          </div>
        </div>
        {muted && (
          <p className="mt-2.5 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-center text-[11px] leading-relaxed text-[var(--text)]">
            小窝现在静悄悄的——主页的喇叭正静音着。把上面任意一个开关打开，声音就会回来。
          </p>
        )}
        <p className="mt-2.5 text-center text-[11px] text-[var(--dim)]">小窝主页右上角的喇叭按钮，可以一下子把所有声音都关掉。</p>
      </div>

      {/* certificate — framed like a keepsake, made to be screenshotted */}
      <div className="relative mt-4 rounded-[1.75rem] bg-[var(--surface)] p-2 shadow-md ring-2 ring-[var(--peach)]/70">
        <div className="relative overflow-hidden rounded-[1.4rem] border-2 border-dashed border-[var(--peach)]/60 px-5 pb-24 pt-5">
          <PawPrint className="absolute -left-2 -top-2 h-10 w-10 rotate-[-18deg] text-[var(--peach)]/25" aria-hidden="true" />
          <PawPrint className="absolute -right-2 -top-2 h-10 w-10 rotate-[18deg] text-[var(--accent)]/20" aria-hidden="true" />
          <PawPrint className="absolute -bottom-3 -left-2 h-10 w-10 rotate-[24deg] text-[var(--accent)]/15" aria-hidden="true" />

          <p className="font-display flex items-center justify-center gap-2 text-center text-sm tracking-[0.5em] text-[var(--dim)]">
            <span className="h-px w-8 bg-[var(--border)]" aria-hidden="true" />
            领 养 证
            <span className="h-px w-8 bg-[var(--border)]" aria-hidden="true" />
          </p>
          <p className="font-display mt-1 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--peach)]">
            <Award className="h-4 w-4" aria-hidden="true" /> ADOPTION CERTIFICATE
          </p>

          <div className="mx-auto mt-2 w-28">
            <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} bandaid={pet.bandaid} />
          </div>
          <p className="font-display text-center text-3xl leading-tight text-[var(--text)]">{pet.name}</p>
          <p className="mt-0.5 text-center text-sm text-[var(--dim)]">{info?.breed} · {STAGE_LABEL[pet.stage]}</p>

          <div className="mx-auto mt-4 max-w-[16rem] space-y-2 text-sm text-[var(--text)]">
            <p className="flex items-baseline justify-between gap-3 border-b border-dotted border-[var(--border)] pb-1.5">
              <span className="shrink-0 text-xs text-[var(--dim)]">领养日期</span>
              <b>{formatDate(pet.adoptedAt)}</b>
            </p>
            <p className="flex items-baseline justify-between gap-3 border-b border-dotted border-[var(--border)] pb-1.5">
              <span className="shrink-0 text-xs text-[var(--dim)]">陪伴天数</span>
              <b>第 {pet.daysTogether} 天</b>
            </p>
          </div>
          <p className="mt-1 text-center text-[11px] text-[var(--dim)]">领养日期写在这里，一天都不会变哦</p>

          <div className="relative mx-auto mt-4 max-w-[17rem] rounded-2xl bg-[var(--bg)] px-4 py-3 ring-1 ring-[var(--border)]">
            <p className="text-[11px] font-semibold tracking-widest text-[var(--peach)]">主人寄语</p>
            <div className="mt-1 flex items-start gap-2">
              <p className="font-display flex-1 text-base leading-relaxed text-[var(--text)]">
                {pet.message ? `「${pet.message}」` : "（还没写，点右边补一句吧）"}
              </p>
              {!editingMsg && (
                <button type="button" aria-label="修改寄语" onClick={() => { setMsgDraft(pet.message); setEditingMsg(true); }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--dim)]">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {editingMsg && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  aria-label="主人寄语"
                  {...FIELDS.updateMessage.message}
                  value={msgDraft}
                  onChange={(e) => setMsgDraft(e.target.value)}
                  placeholder="写一句想对它说的话"
                  className="min-w-0 flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
                <button type="button" onClick={() => msgMut.mutate(msgDraft.trim())}
                  className="min-h-9 shrink-0 rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-white">
                  保存
                </button>
              </div>
            )}
          </div>

          <p className="mx-auto mt-4 max-w-[17rem] text-center text-xs leading-relaxed text-[var(--dim)]">
            兹证明：从 {formatDate(pet.adoptedAt)} 起，{pet.name}正式成为这个家的一员。
          </p>
          <p className="font-display mt-1.5 text-center text-base text-[var(--accent-strong)]">
            管吃管住管抱抱，一辈子，不反悔。
          </p>

          {/* seal */}
          <div className="pointer-events-none absolute bottom-4 right-4 flex h-16 w-16 rotate-[-12deg] items-center justify-center rounded-full border-[2.5px] border-[var(--accent-strong)]/55 text-center" aria-hidden="true">
            <div className="flex h-[3.4rem] w-[3.4rem] items-center justify-center rounded-full border border-[var(--accent-strong)]/45">
              <p className="text-[10px] font-bold leading-tight text-[var(--accent-strong)]/75">一辈子<br />不反悔</p>
            </div>
          </div>
        </div>
      </div>

      {/* little file: the pet's details */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <SectionTitle>
          <span className="inline-flex items-center gap-2">
            <Cake className="h-5 w-5 text-[var(--peach)]" /> {pet.name}的小档案
          </span>
        </SectionTitle>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {[
            { label: "品种", value: info?.breed ?? "—" },
            { label: "性格", value: pet.personality },
            { label: "最爱吃", value: favFood ? favFood.name : "什么都爱吃" },
            { label: "体重", value: `${pet.weightKg.toFixed(1)} kg` },
            { label: "领养日期", value: formatDate(pet.adoptedAt) },
            {
              label: "生日",
              value: pet.birthday
                ? `${Number(pet.birthday.slice(0, 2))} 月 ${Number(pet.birthday.slice(3, 5))} 日`
                : "跟着领养日一起过",
            },
            { label: "陪伴天数", value: `第 ${pet.daysTogether} 天` },
            { label: "已学才艺", value: `${pet.talents.length} 个` },
            {
              label: "正在穿戴",
              value: outfitNames.length > 0 ? outfitNames.join("、") : "素颜出镜",
            },
          ].map((row) => (
            <div key={row.label} className="rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]">
              <dt className="text-[11px] text-[var(--dim)]">{row.label}</dt>
              <dd className="mt-0.5 font-semibold text-[var(--text)]">{row.value}</dd>
            </div>
          ))}
          <div className="col-span-2 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]">
            <dt className="flex items-center gap-1 text-[11px] text-[var(--dim)]">
              <Shirt className="h-3.5 w-3.5" /> 成长阶段
            </dt>
            <dd className="mt-0.5 font-semibold text-[var(--text)]">
              {STAGE_LABEL[pet.stage]}
              {daysToNextStage !== null
                ? ` · 再过 ${daysToNextStage} 天就进入${STAGE_NEXT[pet.stage]}啦`
                : " · 已经长成大孩子啦"}
            </dd>
          </div>
        </dl>
        {/* birthday editor: the special day can be set or corrected
            here any time — celebrations follow it from then on */}
        <div className="mt-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
          {!editingBirthday ? (
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 text-sm text-[var(--text)]">
                {pet.birthday
                  ? <>生日是 <b>{Number(pet.birthday.slice(0, 2))} 月 {Number(pet.birthday.slice(3, 5))} 日</b>，那天会有彩带、蛋糕和小皇冠。</>
                  : <>还没单独填生日——领养纪念日就是它最特别的日子。知道生日的话，可以补在这里。</>}
              </p>
              <button
                type="button"
                onClick={() => {
                  setBMonth(pet.birthday ? pet.birthday.slice(0, 2) : "");
                  setBDay(pet.birthday ? pet.birthday.slice(3, 5) : "");
                  setEditingBirthday(true);
                }}
                aria-label="设置生日"
                className="flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1.5 text-sm font-semibold text-[var(--text)] transition active:scale-95"
              >
                <Pencil className="h-3.5 w-3.5" /> {pet.birthday ? "改生日" : "填生日"}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2" role="group" aria-label="选择生日">
                <select
                  aria-label="生日月份"
                  value={bMonth}
                  onChange={(e) => setBMonth(e.target.value)}
                  className="min-h-11 flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <option value="">月</option>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <option key={i + 1} value={`${i + 1}`.padStart(2, "0")}>{i + 1} 月</option>
                  ))}
                </select>
                <select
                  aria-label="生日日期"
                  value={bDay}
                  onChange={(e) => setBDay(e.target.value)}
                  className="min-h-11 flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] ring-1 ring-[var(--border)] outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <option value="">日</option>
                  {Array.from({ length: 31 }).map((_, i) => (
                    <option key={i + 1} value={`${i + 1}`.padStart(2, "0")}>{i + 1} 日</option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={birthdayMut.isPending || !bMonth || !bDay}
                  onClick={() => birthdayMut.mutate(`${bMonth}-${bDay}`)}
                  className="min-h-10 flex-1 rounded-full bg-[var(--accent)] py-2 text-sm font-bold text-white transition active:scale-95 disabled:opacity-45"
                >
                  保存生日
                </button>
                {pet.birthday && (
                  <button
                    type="button"
                    disabled={birthdayMut.isPending}
                    onClick={() => birthdayMut.mutate(null)}
                    className="min-h-10 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition active:scale-95 disabled:opacity-45"
                  >
                    清除
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingBirthday(false)}
                  className="min-h-10 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition active:scale-95"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
        {info && <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{info.intro}</p>}
      </div>

      {/* stats recap */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <SectionTitle>现在的状态</SectionTitle>
        <div className="mt-2 space-y-2.5">
          <StatBar label="饱食" value={pet.hunger} color="#F59E6C" icon={UtensilsCrossed} />
          <StatBar label="心情" value={pet.mood} color="#F2708A" icon={Heart} />
          <StatBar label="清洁" value={pet.clean} color="#7FB6CC" icon={Droplets} />
          <StatBar label="精力" value={pet.energy} color="#F5B942" icon={Zap} />
          <StatBar label="健康" value={pet.health} color="#8FBF9F" icon={HeartPulse} />
        </div>
        <p className="mt-3 text-xs text-[var(--dim)]">
          累计：喂食 {pet.counts.feeds} 次 · 洗澡 {pet.counts.baths} 次 · 抚摸 {pet.counts.pets} 次 · 一起玩 {pet.counts.games} 局 · 哄睡 {pet.counts.sleeps} 次 · 散步 {state.walkCount} 次
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          小贴士：你不在的时候，它会自己照顾好自己。就算饱食或心情低了一阵子，健康也不会马上掉——要低很久很久，才会慢慢降一点点；回来陪陪它、喂顿好的，很快就补回来啦。
        </p>
      </div>

      {/* health book: checkup reports + the vaccine book */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <SectionTitle><span className="inline-flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[var(--sage)]" /> 健康小本本</span></SectionTitle>
        <div className="mt-2.5 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
          <p className="text-[11px] font-semibold text-[var(--dim)]">疫苗本 · 已接种 {state.vet.vaccines.length} / {catalog.vaccines.length} 针</p>
          {catalog.vaccines.length === 0 ? (
            <p className="mt-1 text-sm text-[var(--dim)]">疫苗本马上就来。</p>
          ) : (
            <ul className="mt-1.5 space-y-1">
              {catalog.vaccines.map((v) => {
                const record = state.vet.vaccines.find((x) => x.id === v.id);
                return (
                  <li key={v.id} className="flex items-center gap-2 text-sm">
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${record ? "bg-[var(--sage)] text-white" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`} aria-hidden="true">
                      {record ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                    </span>
                    <span className="font-semibold text-[var(--text)]">{v.name}</span>
                    <span className="ml-auto text-xs text-[var(--dim)]">{record ? formatDate(record.at) : "还没打 · 去主页「宠物医院」接种"}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {pet.bandaid && <p className="mt-1.5 text-xs font-semibold text-[var(--accent-strong)]">脸蛋上还贴着打疫苗的小创可贴——勇敢的勋章。</p>}
        </div>
        {state.vet.checkups.length > 0 ? (
          <div className="mt-2.5 space-y-2">
            {state.vet.checkups.slice(0, 3).map((c, i) => (
              <div key={c.at} className="rounded-2xl bg-[var(--bg)] px-3 py-2.5 text-sm leading-relaxed text-[var(--text)] ring-1 ring-[var(--border)]">
                <p className="text-[11px] font-semibold text-[var(--dim)]">
                  体检报告 · {formatDateTime(c.at)}{i === 0 ? " · 最近一次" : ""}
                </p>
                <p className="mt-0.5">体重 {c.weightKg.toFixed(1)} kg · {c.teeth}</p>
                <p>{c.coat}</p>
                <p className="text-[var(--dim)]">医生的话：{c.note}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">还没有体检记录。去主页的「宠物医院」做第一次体检吧，医生说话轻轻的，还有小零食。</p>
        )}
      </div>

      {/* talents */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <SectionTitle><span className="inline-flex items-center gap-2"><GraduationCap className="h-5 w-5 text-[var(--peach)]" /> 才艺小课堂</span></SectionTitle>
        {notice && <p className="fade-up mt-2 rounded-2xl bg-[var(--surface-alt)] px-3 py-2 text-center text-sm text-[var(--text)]" role="status">{notice}</p>}
        <div className="mt-2 space-y-2.5">
          {catalog.talents.filter((t) => {
            if (!t.kinds) return true;
            const kind = pet.speciesId.split("-")[0] ?? "";
            // generic talents stay for the classic five kinds; species
            // talents show only for their own kind.
            return t.kinds.includes(kind);
          }).map((t) => {
            const learned = pet.talents.includes(t.id);
            const canLearn = pet.intimacyLevel >= t.needLevel;
            return (
              <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base text-[var(--text)]">{t.name}</p>
                  <p className="text-xs text-[var(--dim)]">{t.desc} · 亲密度 Lv{t.needLevel} 解锁</p>
                </div>
                {learned ? (
                  <button type="button" onClick={() => { setPerforming(t.id); setTimeout(() => setPerforming(null), 1500); }}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white transition active:scale-95">
                    <Play className="h-4 w-4" /> 表演
                  </button>
                ) : canLearn ? (
                  <button type="button" disabled={learnMut.isPending} onClick={() => learnMut.mutate(t.id)}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-[var(--sage)] px-4 py-2 font-display text-sm text-white transition active:scale-95 disabled:opacity-50">
                    <Sparkles className="h-4 w-4" /> 学习
                  </button>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-2 text-xs font-semibold text-[var(--dim)]">
                    <Lock className="h-3.5 w-3.5" /> Lv{t.needLevel}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[var(--dim)]">点「表演」，{pet.name}会在上面的小舞台展示给你看。</p>
      </div>

      {/* little-finds album: pure collection, found by the pet out and about */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="flex items-baseline justify-between gap-2">
          <SectionTitle><span className="inline-flex items-center gap-2"><Compass className="h-5 w-5 text-[var(--peach)]" /> 小发现图鉴</span></SectionTitle>
          <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
            已收集 {state.finds.length} / {catalog.treasures.length}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          {pet.name}散步、玩耍的时候，偶尔会捡回一些小东西送给你。慢慢攒，不着急。
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {catalog.treasures.map((t) => {
            const found = state.finds.find((f) => f.id === t.id);
            // Limited keepsakes (from the favourite recipes) get a gold
            // frame and a 限定 tag; un-found they stay just as unspoiled
            // as any other cell — only "还没发现".
            if (!found) {
              return (
                <div key={t.id} className={`relative flex items-center gap-2.5 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ${t.limited ? "ring-2 ring-[var(--coin)]/70" : "ring-1 ring-[var(--border)]"}`}>
                  {t.limited && (
                    <span className="absolute -top-2 right-2 rounded-full bg-[var(--coin)] px-1.5 py-px text-[10px] font-bold text-[#5b4636] shadow-sm">限定</span>
                  )}
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.limited ? "bg-[var(--coin)]/15 text-[var(--coin)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`} aria-hidden="true">
                    <HelpCircle className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base text-[var(--dim)]">还没发现</p>
                    <p className="text-[11px] leading-snug text-[var(--dim)]">{t.limited ? "藏在某个特别的小搭配里" : "藏在小窝的某个角落里"}</p>
                  </div>
                </div>
              );
            }
            const Icon = TREASURE_ICONS[t.icon] ?? Sparkles;
            return (
              <div key={t.id} className={`relative rounded-2xl bg-[var(--bg)] px-3 py-2.5 ${t.limited ? "ring-2 ring-[var(--coin)]" : "ring-1 ring-[var(--border)]"}`}>
                {t.limited && (
                  <span className="absolute -top-2 right-2 rounded-full bg-[var(--coin)] px-1.5 py-px text-[10px] font-bold text-[#5b4636] shadow-sm">限定</span>
                )}
                <div className="flex items-center gap-2.5">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${t.limited ? "bg-[var(--coin)]/20 text-[var(--coin)] ring-[var(--coin)]/50" : "bg-[var(--accent)]/15 text-[var(--accent-strong)] ring-[var(--accent)]/30"}`} aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base leading-snug text-[var(--text)]">{t.name}</p>
                    <p className="text-[11px] text-[var(--dim)]">
                      {formatDate(found.firstAt)}{found.count > 1 ? ` · 找到过 ${found.count} 次` : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{t.origin.replaceAll("{name}", pet.name)}</p>
              </div>
            );
          })}
        </div>

        {/* visitor gifts: what the neighbourhood friends brought over,
            plus each friend's third-visit keepsake in its gold cell */}
        <div className="mt-5 border-t border-dashed border-[var(--border)] pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-base text-[var(--text)]">访客礼物</p>
            <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
              已收集 {catalog.giftTreasures.filter((t) => state.finds.some((f) => f.id === t.id)).length} / {catalog.giftTreasures.length}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
            朋友们串门时留下的小礼物。同一位朋友来满三次，还会送一件专属的老朋友纪念品。
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {catalog.visitors.map((v) => (
              <span key={v.id} className="rounded-full bg-[var(--bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] ring-1 ring-[var(--border)]">
                {v.name} · 来过 {state.visitorVisits[v.id] ?? 0} 次
              </span>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {catalog.giftTreasures.map((t) => {
              const found = state.finds.find((f) => f.id === t.id);
              if (!found) {
                return (
                  <div key={t.id} className={`relative flex items-center gap-2.5 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ${t.keepsake ? "ring-2 ring-[var(--coin)]/70" : "ring-1 ring-[var(--border)]"}`}>
                    {t.keepsake && (
                      <span className="absolute -top-2 right-2 rounded-full bg-[var(--coin)] px-1.5 py-px text-[10px] font-bold text-[#5b4636] shadow-sm">老朋友</span>
                    )}
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.keepsake ? "bg-[var(--coin)]/15 text-[var(--coin)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`} aria-hidden="true">
                      <HelpCircle className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base text-[var(--dim)]">还没收到</p>
                      <p className="text-[11px] leading-snug text-[var(--dim)]">{t.keepsake ? "老朋友的纪念品，藏在第三次串门里" : "等朋友们来串门时带来"}</p>
                    </div>
                  </div>
                );
              }
              const Icon = TREASURE_ICONS[t.icon] ?? Sparkles;
              return (
                <div key={t.id} className={`relative rounded-2xl bg-[var(--bg)] px-3 py-2.5 ${t.keepsake ? "ring-2 ring-[var(--coin)]" : "ring-1 ring-[var(--border)]"}`}>
                  {t.keepsake && (
                    <span className="absolute -top-2 right-2 rounded-full bg-[var(--coin)] px-1.5 py-px text-[10px] font-bold text-[#5b4636] shadow-sm">老朋友</span>
                  )}
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${t.keepsake ? "bg-[var(--coin)]/20 text-[var(--coin)] ring-[var(--coin)]/50" : "bg-[var(--accent)]/15 text-[var(--accent-strong)] ring-[var(--accent)]/30"}`} aria-hidden="true">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base leading-snug text-[var(--text)]">{t.name}</p>
                      <p className="text-[11px] text-[var(--dim)]">{formatDate(found.firstAt)}</p>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{t.origin.replaceAll("{name}", pet.name)}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* weekly memories: one keepsake per completed weekly goal —
            the album's record of the little storylines you lived */}
        <div className="mt-5 border-t border-dashed border-[var(--border)] pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-base text-[var(--text)]">每周回忆</p>
            <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
              已收集 {catalog.weeklyMemories.filter((t) => state.finds.some((f) => f.id === t.id)).length} / {catalog.weeklyMemories.length}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
            每完成一个本周小目标，就会带回一件回忆物品。一周一件，慢慢攒成你们的日历。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {catalog.weeklyMemories.map((t) => {
              const found = state.finds.find((f) => f.id === t.id);
              if (!found) {
                return (
                  <div key={t.id} className="flex items-center gap-2.5 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--dim)]" aria-hidden="true">
                      <HelpCircle className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base text-[var(--dim)]">还没带回</p>
                      <p className="text-[11px] leading-snug text-[var(--dim)]">藏在某个本周小目标里</p>
                    </div>
                  </div>
                );
              }
              const Icon = TREASURE_ICONS[t.icon] ?? Sparkles;
              return (
                <div key={t.id} className="rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--coin)]/20 text-[var(--coin)] ring-1 ring-[var(--coin)]/50" aria-hidden="true">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base leading-snug text-[var(--text)]">{t.name}</p>
                      <p className="text-[11px] text-[var(--dim)]">{formatDate(found.firstAt)}</p>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{t.origin.replaceAll("{name}", pet.name)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* achievement wall: the milestones grown into a system — every
          goal shows its true live progress, finished ones shine gold */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="flex items-baseline justify-between gap-2">
          <SectionTitle><span className="inline-flex items-center gap-2"><Award className="h-5 w-5 text-[var(--coin)]" /> 成就墙</span></SectionTitle>
          <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
            已达成 {state.achievements.filter((a) => a.done).length} / {state.achievements.length}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          都是你们一起走出来的故事——不着急，慢慢点亮。达成的那一刻，小窝会为你们庆祝。
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {state.achievements.map((a) => (
            <div key={a.id} className={`rounded-2xl px-3 py-2.5 ${a.done ? "bg-[var(--coin)]/12 ring-2 ring-[var(--coin)]/70" : "bg-[var(--bg)] ring-1 ring-[var(--border)]"}`}>
              <div className="flex items-center gap-2">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${a.done ? "bg-[var(--coin)] text-white" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`} aria-hidden="true">
                  {a.done ? <Check className="h-4 w-4" /> : <Medal className="h-4 w-4" />}
                </span>
                <p className={`font-display min-w-0 text-base leading-snug ${a.done ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>{a.name}</p>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{a.desc}</p>
              {a.done ? (
                <p className="mt-1.5 text-[11px] font-bold text-[var(--coin)]">已达成</p>
              ) : (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                    <div className="h-full rounded-full bg-[var(--coin)] transition-all duration-500" style={{ width: `${Math.min(100, (a.current / a.target) * 100)}%` }} />
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--dim)]">{a.current}/{a.target}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* album & diary */}
      <div className="mt-4">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[var(--surface)] p-1 shadow-sm ring-1 ring-[var(--border)]" role="tablist" aria-label="纪念册">
          <button type="button" role="tab" aria-selected={tab === "album"} onClick={() => setTab("album")}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition ${tab === "album" ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}>
            <Images className="h-4 w-4" /> 纪念册
          </button>
          <button type="button" role="tab" aria-selected={tab === "diary"} onClick={() => setTab("diary")}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition ${tab === "diary" ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}>
            <BookOpenText className="h-4 w-4" /> {pet.name}的日记
          </button>
        </div>

        {tab === "album" && (
          <div className="mt-3 space-y-2.5">
            {/* 相册： photo-booth snapshots, re-rendered in the frame
                and pose they were taken with */}
            <section aria-label="相册" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
              <div className="flex items-baseline justify-between gap-2">
                <SectionTitle>
                  <span className="inline-flex items-center gap-2">
                    <Images className="h-5 w-5 text-[var(--accent)]" /> 相册
                  </span>
                </SectionTitle>
                <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">已拍 {photos.length} 张</span>
              </div>
              {photos.length === 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                  还没有照片呢——点上面或者主页的「拍照」，给{pet.name}拍第一张吧，可以选相框和姿势哦。
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {photos.map((p) => {
                    const fs = FRAME_STYLE[(p.frame as PhotoFrame) ?? "peach"] ?? FRAME_STYLE.peach;
                    const poseExpr = PHOTO_POSES.find((x) => x.id === (p.pose as PhotoPose))?.expr ?? "happy";
                    return (
                      <figure key={p.id} className="rounded-2xl p-1.5 shadow-sm" style={{ background: fs.outer }}>
                        <div className="overflow-hidden rounded-[0.9rem] px-2 pb-2 pt-2 ring-1" style={{ background: fs.inner, ["--tw-ring-color" as string]: fs.ring }}>
                          <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={poseExpr} outfit={pet.outfit} bandaid={pet.bandaid} />
                          <figcaption className="mt-1 text-center">
                            <span className="font-display block truncate text-sm leading-snug" style={{ color: fs.ink }}>{p.text}</span>
                            <span className="block text-[10px]" style={{ color: fs.sub }}>{formatDate(p.at)}</span>
                          </figcaption>
                        </div>
                      </figure>
                    );
                  })}
                </div>
              )}
            </section>
            {/* golden milestones: days together, growing up, growing
                closer, and little game triumphs — each framed in gold
                with its date, the album's hall of fame */}
            {milestones.length > 0 && (
              <section aria-label="金色里程碑" className="rounded-3xl bg-gradient-to-b from-[var(--coin)]/15 to-[var(--surface)] p-4 shadow-sm ring-2 ring-[var(--coin)]/60">
                <SectionTitle>
                  <span className="inline-flex items-center gap-2">
                    <Medal className="h-5 w-5 text-[var(--coin)]" /> 金色里程碑
                  </span>
                </SectionTitle>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  陪伴的日子、长大的瞬间、心贴得更近的时刻——每一个，都值得裱起来。
                </p>
                <div className="mt-3 space-y-2.5">
                  {milestones.map((a) => (
                    <article key={a.id} className="rounded-2xl bg-[var(--surface)] px-3.5 py-3 ring-1 ring-[var(--coin)]/50">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="flex min-w-0 items-center gap-2 font-display text-base text-[var(--text)]">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--coin)]/25 text-[var(--coin)] ring-1 ring-[var(--coin)]/60" aria-hidden="true">
                            <Medal className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">{a.title}</span>
                        </h3>
                        <time className="shrink-0 text-xs font-semibold text-[var(--coin)]">{formatDate(a.at)}</time>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{a.text}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}
            {/* "第一次…" memory timeline: every first happened once and
                is never repeated — the story of how you two began. */}
            <section aria-label="第一次回忆时间线" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
              <SectionTitle>
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[var(--peach)]" /> 第一次… · 回忆时间线
                </span>
              </SectionTitle>
              {firsts.length === 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                  还没有记下第一个故事呢——喂{pet.name}吃第一顿饭、摸摸它的头，故事就从这里开始啦。
                </p>
              ) : (
                <ol className="relative mt-3 space-y-4 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[var(--border)]">
                  {firsts.map((f) => (
                    <li key={f.id} className="relative pl-6">
                      <span className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full bg-[var(--accent)] ring-4 ring-[var(--accent)]/20" aria-hidden="true" />
                      <p className="text-xs text-[var(--dim)]">{formatDate(f.at)}</p>
                      <p className="font-display mt-0.5 text-base leading-snug text-[var(--text)]">{f.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-[var(--dim)]">{f.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
            {albumRest.length === 0 && milestones.length === 0 && firsts.length === 0 && <p className="py-6 text-center text-sm text-[var(--dim)]">纪念册还是空的，你们的故事才刚刚开始。</p>}
            {albumRest.map((a) => (
              <article key={a.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex min-w-0 items-center gap-2 font-display text-base text-[var(--text)]">
                    <span className="shrink-0 rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-semibold text-[var(--peach)]">
                      {ALBUM_KIND_LABEL[a.kind] ?? "纪念"}
                    </span>
                    <span className="min-w-0">{a.title}</span>
                  </h3>
                  <time className="shrink-0 text-xs text-[var(--dim)]">{formatDateTime(a.at)}</time>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{a.text}</p>
              </article>
            ))}
          </div>
        )}
        {tab === "diary" && (
          <div className="mt-3 space-y-2.5">
            {state.diary.length === 0 && <p className="py-6 text-center text-sm text-[var(--dim)]">它还没写日记，过段时间再来翻翻。</p>}
            {state.diary.map((d) => (
              <article key={d.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
                <time className="text-xs text-[var(--dim)]">{formatDateTime(d.at)}</time>
                <p className="font-display mt-1 text-base leading-relaxed text-[var(--text)]">「{d.text}」</p>
              </article>
            ))}
            <p className="text-center text-xs text-[var(--dim)]">日记是{pet.name}悄悄写的，它说可以给你看。</p>
          </div>
        )}
      </div>

      {showCard && (
        <ShareCardModal state={state} catalog={catalog} onClose={() => setShowCard(false)} />
      )}

      {showPhoto && (
        <PhotoModal state={state} catalog={catalog} onState={onState} onClose={() => setShowPhoto(false)} />
      )}
    </div>
  );
}
