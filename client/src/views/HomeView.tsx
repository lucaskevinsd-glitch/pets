import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
Apple, Bath, Bone, BookOpen, Brush, Bug, Cake, CakeSlice, Camera, Carrot, Check, ClipboardList, CloudSun, Cookie, CookingPot, Croissant, CupSoda, Dessert, Drumstick, Droplets, Fish, FishSymbol, Flag, Footprints, Gamepad2, Gift, Hand, Heart, Images, Leaf, Medal, Search, Waves,
HeartPulse, Milk, Moon, MoonStar, Pill, ShoppingBag, ShoppingBasket, Soup, Sparkles, Stethoscope, Sun, UtensilsCrossed, Volume2, VolumeX, Wheat, X,
Zap, type LucideIcon,
} from "lucide-react";
import { api } from "../api";
import { dayPhase, STAGE_LABEL, type Catalog, type GameState, type Pet } from "../lib";
import { FurnitureArt, HamsterWheel, PetSvg, type PetExpression, type PetPace } from "../PetSvg";
import { Bubble, CoinBadge, ParticleBurst, PrimaryButton, StatBar } from "../ui";
import { BathModal } from "./BathModal";
import { PhotoModal } from "./PhotoModal";
import { ShareCardModal } from "./ShareCard";
import { GroomModal, VetModal, WalkModal } from "./CareModals";
import { sfx, soundAudible, toggleMasterMute, unlockAudio } from "../sound";

type Behavior =
  | "idle" | "look" | "chase" | "daydream"
  | "stretch" | "nuzzle" | "doze" | "butterfly" | "bowl" | "aloof"
  | "stumble" | "hugtoy" | "hop" | "circle" | "sunbathe" | "groom" | "doorwait"
  | "toy" | "zoomies" | "wheel" | "follow" | "jumpup" | "stash" | "curlup" | "swimlook";

const IDLE_BUBBLES: Record<Behavior, string[]> = {
  idle: ["今天也要一起玩哦。", "我把小窝收拾好啦，好看吗？", "嘿嘿，被你看着，有点开心。"],
  look: ["窗外那朵云，像棉花糖。", "小鸟飞过去啦，它要去哪儿呢……", "外面的世界好大，但我还是最喜欢这里。"],
  chase: ["站住！尾巴！别跑！", "差一点就抓到了……再来！", "转圈圈，头好晕，但是好玩。"],
  daydream: ["要是零食会下雨就好了。", "我在想，主人是不是也在想我。", "今天的阳光，晒得肚皮暖暖的。"],
  stretch: ["（伸了个大大的懒腰）睡醒啦，浑身都舒展开了。", "它伸懒腰伸到一半，差点把自己伸成一张小弓。"],
  nuzzle: ["它蹭了蹭你的腿，意思是：我在这里哦，看看我嘛。", "它绕着你转了一圈，最后把脑袋靠在你脚边。"],
  doze: ["它困得直点头，又努力睁开眼——还想陪你一会儿。", "脑袋一点一点的，像在跟瞌睡虫拔河。"],
  butterfly: ["有只小蝴蝶！它踮起脚扑了一下，没扑到，但很快乐。", "它追着蝴蝶跑了两步，又假装自己只是路过。"],
  bowl: ["它盯着食盆看了好一会儿，又回头看看你，眼神里写满了暗示。", "它把食盆往你这边推了推：你懂的。"],
  aloof: ["它把头扭到一边，假装在看风景，耳朵却一直朝着你。", "哼，它才没有在等你摸它呢……就是随便站站。"],
  stumble: ["它迈着小短腿走过来，左脚拌右脚，扑通坐了个屁股墩，又自己爬起来啦。", "走路还不太稳呢，它晃了晃，又站直了：没事，我可以的！"],
  hugtoy: ["它抱着小玩具蜷成一团，呼吸慢慢变轻——抱着喜欢的东西，觉都睡得更香。", "它把脸埋进玩具里，耳朵一抖一抖，做了个软乎乎的梦。"],
  hop: ["它在练习小跳跃！一、二——跳！落地的时候自己都惊呆了。", "它蹦了一下，又蹦了一下，越蹦越高，快乐也跟着往上冒。"],
  circle: ["它围着你转了一圈，又一圈，像一颗快乐的小卫星。", "它绕着你跑圈圈，跑到最后，把自己都转晕啦。"],
  sunbathe: ["它摊在阳光最暖的那块地板上，肚皮朝上，晒得眯起了眼。", "阳光落在它身上，它一动不动，连尾巴尖都懒洋洋的。"],
  groom: ["它优雅地舔了舔爪子，又顺了顺脸上的毛，讲究得像个小大人。", "它慢条斯理地舔着爪子，每一下都认认真真，像在过一种很讲究的生活。"],
  doorwait: ["它守在门口坐了一会儿，耳朵竖着——它说，要第一个迎接你。", "它趴在门口的地垫上，望着门的方向：你回来的时候，它想第一个知道。"],
  toy: ["它叼着最喜欢的玩具跑到你面前，放下，坐好，眼睛亮晶晶地看着你：陪我玩这个嘛。", "它把玩具往你脚边推了推，又推了推——暗示得明明白白。"],
  zoomies: ["快乐满格啦！它突然满屋子跑酷，刹车的时候还漂移了一下，今天一定是超好的一天。", "它毫无预兆地冲刺起来，绕着小窝跑了两圈——这是它表达开心的方式，藏都藏不住。"],
  wheel: ["它爬上跑轮，跑出一首哒哒哒的小夜曲，跑到兴头上还回头看了你一眼：我快不快？", "跑轮转起来啦！它的小短腿倒腾得飞快，腮帮子里的零食一点都没耽误。"],
  follow: ["它一步一步跟在你身后挪，你停它也停，还歪头嘎了一声：继续走呀，我跟着呢。", "跟屁虫上线！它摇摇摆摆跟了你一整圈，影子都快跟它混熟了。"],
  jumpup: ["它突然蹦上了家具，又矜持地蹦下来——龙猫的弹跳力，不需要解释。", "它在高处坐了一会儿，耳朵转了转：这个高度，看你刚刚好。"],
  stash: ["它叼着一件小东西窜进小窝深处，出来时假装无事发生——秘密小窝又添新货啦。", "它在某个奇怪的角落睡着了，长长一条摊得平平的，喊都喊不醒。"],
  curlup: ["它慢慢缩成一个小刺球，又悄悄探出鼻子闻了闻——确认安全，才展开一点点。", "它鼓起勇气走到小窝中间，站了三秒，又小跑回角落：今天进步啦。"],
  swimlook: ["它在鱼缸里慢慢游，隔着玻璃一直看着你，吐了串泡泡：发呆的时候，时间过得特别温柔。", "它绕着小城堡游了一圈，又回到缸边——它最喜欢的位置，就是能看见你的地方。"],
};

/** Idle bubble lines in the pet's current growth-stage voice — ten per
 *  stage, never mixed across stages: babies babble in short doubled
 *  words and simple questions, juveniles show off new skills and ask
 *  about everything, adults speak gently, look after the owner, and
 *  remember being small. */
const STAGE_IDLE_LINES: Record<Pet["stage"], string[]> = {
  baby: [
    "这是什么呀？亮亮的……是星星掉下来了吗？",
    "抱抱……想要抱抱嘛。",
    "我的小肚肚，圆圆的，嘿嘿。",
    "你、你会一直在这里吗？拉钩钩哦。",
    "刚刚那个影子……是我的尾巴呀，吓我一跳！",
    "困困……但是还想再看你一眼……就一眼……",
    "这个软软的，是我的小窝。我好喜欢这里。",
    "你笑啦！你笑，我就也想笑。",
    "一小步，一小步……我走过来啦，厉害吧？",
    "世界上最好闻的味道，就是你身上的味道。",
  ],
  juvenile: [
    "你猜我今天发现了什么？窗台上有一片叶子，形状像小爱心！",
    "我现在跳得可高啦，不信你看——嘿！看到没？",
    "等我再长大一点，我要把整个小窝都探险一遍！",
    "我今天自己把玩具收好啦，是不是很能干？",
    "为什么云会动呀？是不是风在推着它们散步？",
    "我学会新本事啦！要不要看我表演一个？",
    "我觉得我今天又长高了一点点，你发现了吗？",
    "那只小鸟每天都来，它是不是也想跟我做朋友呀？",
    "我把最喜欢的位置让给你坐，我坐旁边，这样我们挨得近。",
    "长大是什么感觉呀？我有点好奇，又有点舍不得现在。",
  ],
  adult: [
    "你回来了。今天过得还顺利吗？坐下来，慢慢跟我说。",
    "还记得我刚来的时候吗？小小一只，抱在手里刚刚好。一转眼，我都能替你守门了。",
    "你忙的时候，我就安安静静陪着。不出声的陪伴，也是陪伴。",
    "要是你今天有点累，就靠着我歇一会儿。我的暖和，一直都给你留着。",
    "小时候我总追着尾巴跑，现在想想，那时候的快乐真简单——不过现在，我更懂珍惜了。",
    "这个家，是你一点一点布置成这样的。我都看在眼里，记在心里。",
    "你不用总想着陪我玩。你在，就是我最安心的事。",
    "我把今天的阳光晒进了毛里，等你回来，分你一半暖和。",
    "日子慢慢过就好。我陪你，从小时候，陪到很久很久以后。",
    "你看，我是不是和刚来时不一样啦？个头长了，心也长了——更会爱你了。",
  ],
};

/** Extra idle lines shared by every stage — stage-neutral, first
 *  person, pure warmth (no waiting, no guilt, no nudging). They are
 *  mixed into the plain-idle draw alongside the pet's own stage pool,
 *  so a pet that simply sits with you has more small things to say
 *  before anything repeats. */
const IDLE_EXTRA_LINES: string[] = [
  "我把垫子拍得松松软软的，身子一躺就陷进去，舒服得直叹气。",
  "刚刚打了个小哈欠……不是困哦，是日子过得太舒服啦。",
  "地板上的光斑挪来挪去，我伸爪子按住一个——哎，又溜走啦。",
  "今天的小窝，闻起来有阳光和干净毛毯的味道，闻着就安心。",
  "我数了数自己的小宝贝：一个玩具、一块小毯子，还有你——你是最珍贵的那个。",
  "要是快乐有声音，大概就是我喉咙里小小的呼噜声吧。",
  "我悄悄练习了一下微笑，等你看过来的时候，第一个就笑给你看。",
  "我趴在最喜欢的角落里，下巴搁在爪子上，眯着眼，把时间过得慢慢的。",
  "风从窗缝里溜进来，凉凉的、痒痒的，我的耳朵轻轻动了动。",
  "慢慢过日子真好：有吃有喝，有小窝有你，什么都不缺。",
  "我学着窗外的小鸟歪了歪头——它说，这样看世界，会更可爱一点。",
  "我的尾巴自己摇了起来，它好像比我还先知道，我有多开心。",
];

/** Wake-up lines in the pet's stage voice, said right after a nap. */
const STAGE_WAKE_LINES: Record<Pet["stage"], string[]> = {
  baby: [
    "唔……睡醒啦……第一个想看见的，就是你。",
    "（揉揉眼睛）我做了一个有你的梦，醒来你真的在，开心。",
  ],
  juvenile: [
    "睡醒啦！这一觉充满电了，陪我玩一会儿嘛。",
    "我梦见自己跳得好高好高！醒来第一件事：试试看！",
  ],
  adult: [
    "唔——睡了个好觉。它伸了个懒腰：你一直在旁边，我睡得特别安稳。",
    "醒啦。它慢悠悠地走到你身边：休息好了，接下来陪你慢慢过。",
  ],
};

/** Weighted idle-behaviour draw: the pet's growth stage opens its own
 *  exclusive behaviours at high weight （幼崽 stumbles and hugs its toy,
 *  少年 hops and chases butterflies, 成年 sunbathes, grooms and waits
 *  by the door), and the pet's personality tilts the pool on top of
 *  that （粘人 loves nuzzling legs, 傲娇 turns its head away, 贪吃
 *  stares at the bowl, 好奇 watches the window…) — the two weightings
 *  stack, and nothing is ever locked in or out entirely. */
function pickBehavior(
  personality: string,
  stage: Pet["stage"],
  opts: { mood: number; energy: number; kind: string; hour: number },
): Behavior {
  const w: Record<Behavior, number> = {
    idle: 30, look: 12, chase: 6, daydream: 14,
    stretch: 8, nuzzle: 8, doze: 8, butterfly: 6, bowl: 0, aloof: 0,
    stumble: 0, hugtoy: 0, hop: 0, circle: 0, sunbathe: 0, groom: 0, doorwait: 0,
    toy: 0, zoomies: 0, wheel: 0, follow: 0, jumpup: 0, stash: 0, curlup: 0, swimlook: 0,
  };
  // The pet takes initiative: rested and content, it fetches its toy
  // and asks to play; bursting with happiness, it does zoomies; a
  // hamster always drifts back to its wheel.
  if (opts.mood >= 45 && opts.energy >= 35) w.toy = 10;
  if (opts.mood >= 85 && opts.energy >= 40) w.zoomies = 13;
  if (opts.kind === "hamster") w.wheel = 15;
  if (opts.kind === "duck") { w.follow = 18; w.nuzzle *= 1.6; }
  // Nocturnal companions live on the opposite clock: the chinchilla
  // dozes through the day and bounces all night; the hedgehog curls up
  // by day and takes its little night walks after dark.
  const isNight = opts.hour >= 20 || opts.hour < 6;
  if (opts.kind === "chinchilla") {
    if (isNight) { w.jumpup = 36; w.aloof = Math.max(w.aloof, 10); w.doze *= 0.3; w.daydream *= 0.7; w.chase *= 1.8; }
    else { w.jumpup = 6; w.aloof = Math.max(w.aloof, 12); w.doze *= 2.2; }
  }
  if (opts.kind === "ferret") { w.stash = 17; w.zoomies = Math.max(w.zoomies, 10); }
  if (opts.kind === "hedgehog") {
    if (isNight) { w.curlup = 7; w.doze *= 0.45; w.look *= 1.9; w.stretch *= 1.5; }
    else { w.curlup = 16; w.doze *= 1.4; }
  }
  if (opts.kind === "turtle") { w.sunbathe = Math.max(w.sunbathe, 18); w.daydream *= 1.5; }
  if (opts.kind === "goldfish") { w.swimlook = 20; w.look *= 1.6; }
  if (stage === "baby") {
    w.stumble = 13; w.hugtoy = 11; w.doze *= 1.9; w.chase *= 2.6; w.daydream *= 0.7;
  } else if (stage === "juvenile") {
    w.hop = 13; w.circle = 11; w.butterfly *= 1.8; w.look *= 1.5; w.chase *= 1.2;
  } else {
    w.sunbathe = 12; w.groom = 11; w.doorwait = 10; w.stretch *= 1.7; w.look *= 1.4; w.doze *= 0.6;
  }
  if (personality === "粘人") w.nuzzle *= 3;
  else if (personality === "傲娇") w.aloof = 15;
  else if (personality === "贪吃") w.bowl = 16;
  else if (personality === "好奇") { w.look *= 2.2; w.butterfly *= 1.8; }
  else if (personality === "安静") { w.daydream *= 1.6; w.doze *= 1.6; w.chase *= 0.4; }
  else if (personality === "活泼") { w.chase *= 2; w.butterfly *= 2; w.stretch *= 1.5; }
  const entries = (Object.entries(w) as [Behavior, number][]).filter(([, v]) => v > 0);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  let roll = Math.random() * total;
  for (const [b, v] of entries) {
    roll -= v;
    if (roll <= 0) return b;
  }
  return "idle";
}

/** Fallback dream lines, only used if the catalog pool ever comes back
 *  empty — the live pool is the server's 20-line DREAM_LINES. */
const DREAM_FALLBACK = [
  "呼……草莓……好大一颗……咬一口……",
  "嗯……主人……一起跑……等等我……",
  "嘿嘿……罐头山……爬上去……全是我的……",
  "嗯……明天……还要一起玩……说好了哦……",
];

/** Artwork for a visiting friend: the cat and the dog reuse PetSvg; the
 *  pigeon and the bee get their own small hand-drawn scenes. */
function VisitorArt({ id, speciesId }: { id: string; speciesId: string | null }) {
  if (id === "gugu") {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="白鸽咕咕">
        <path d="M14 62 Q4 78 16 84 Q30 82 34 70 Z" fill="#C9CEDA" />
        <ellipse cx="48" cy="60" rx="30" ry="23" fill="#EDF0F5" />
        <ellipse cx="42" cy="58" rx="17" ry="11" fill="#C9CEDA" transform="rotate(-18 42 58)" />
        <circle cx="72" cy="36" r="15" fill="#F7F8FA" />
        <circle cx="66" cy="30" r="6" fill="#BFE3D0" opacity="0.8" />
        <polygon points="85,34 96,38 85,42" fill="#F59E6C" />
        <circle cx="76" cy="33" r="2.4" fill="#3B3B3B" />
        <circle cx="77" cy="32" r="0.9" fill="#FFFFFF" />
        <rect x="24" y="70" width="17" height="12" rx="1.5" fill="#FFFFFF" stroke="#C9CEDA" strokeWidth="1.4" transform="rotate(-8 32 76)" />
        <path d="M32.5 74.2 C31 72 27.8 73.4 28.6 75.6 C29.2 77.2 32.5 79 32.5 79 C32.5 79 35.8 77.2 36.4 75.6 C37.2 73.4 34 72 32.5 74.2 Z" fill="#F2708A" transform="rotate(-8 32 76)" />
        <path d="M42 82 L42 88 M56 82 L56 88" stroke="#F59E6C" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "wengweng") {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="小蜜蜂嗡嗡">
        <ellipse cx="38" cy="26" rx="15" ry="9" fill="#FFFFFF" opacity="0.85" transform="rotate(-24 38 26)" />
        <ellipse cx="64" cy="20" rx="12" ry="7" fill="#FFFFFF" opacity="0.7" transform="rotate(18 64 20)" />
        <polygon points="16,58 6,52 12,66" fill="#8A6F4D" />
        <ellipse cx="48" cy="58" rx="27" ry="21" fill="#FFD93D" />
        <path d="M36 39 Q32 58 36 77" stroke="#5B4636" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M52 38 Q48 58 52 78" stroke="#5B4636" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="73" cy="46" r="13" fill="#FFD93D" />
        <path d="M70 34 Q66 26 60 24 M78 33 Q78 24 83 20" stroke="#5B4636" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="23" r="2.6" fill="#5B4636" />
        <circle cx="84" cy="19" r="2.6" fill="#5B4636" />
        <circle cx="76" cy="44" r="2.4" fill="#3B3B3B" />
        <circle cx="77" cy="43" r="0.9" fill="#FFFFFF" />
        <path d="M74 51 Q78 54 82 51" stroke="#5B4636" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="68" cy="51" r="3" fill="#F6A5B8" opacity="0.8" />
      </svg>
    );
  }
  return <PetSvg speciesId={speciesId ?? "cat-orange"} stage="juvenile" expression="happy" />;
}

const FOOD_ICONS: Record<string, LucideIcon> = {
  kibble: Wheat, can: Soup, fish: Fish, carrot: Carrot, biscuit: Bone, milk: Milk,
  "pumpkin-porridge": CookingPot, "carrot-sticks": Carrot, "blueberry-yogurt": CupSoda,
  "chicken-meatballs": Drumstick, salmon: FishSymbol, "honey-cake": CakeSlice,
  "strawberry-cookie": Cookie, "honey-bun": Croissant, "apple-slices": Apple, "honey-jar": Dessert,
  "duck-greens": Leaf, "chin-haycake": CakeSlice, "ferret-jerky": Drumstick, mealworm: Bug,
  "turtle-greens": Leaf, "fish-flakes": Fish,
};

/** The day's weather, seeded by the calendar date: the whole day
 *  shares one sky. Winter days can snow; other days mix sun, cloud and
 *  a little rain. Pure scenery — it never touches the pet's stats. */
type Weather = "sunny" | "cloudy" | "rain" | "snow";
function weatherOf(d: Date): Weather {
  const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  const roll = ((seed * 1103515245 + 12345) % 1000) / 1000;
  const month = d.getMonth() + 1;
  const winter = month === 12 || month === 1 || month === 2;
  if (winter && roll < 0.22) return "snow";
  if (roll < 0.48) return "sunny";
  if (roll < 0.78) return "cloudy";
  return "rain";
}

type Season = "spring" | "summer" | "autumn" | "winter";
function seasonOf(d: Date): Season {
  const m = d.getMonth() + 1;
  if (m >= 3 && m <= 5) return "spring";
  if (m >= 6 && m <= 8) return "summer";
  if (m >= 9 && m <= 11) return "autumn";
  return "winter";
}

function skyClass(phase: string, sleeping: boolean): string {
  if (sleeping) return "from-[#2C3E63] via-[#3A4A75] to-[#57689A]";
  switch (phase) {
    case "dawn": return "from-[#FBD9A8] via-[#FCE9C8] to-[#FFF6E3]";
    case "day": return "from-[#A8D8EA] via-[#CDEBF7] to-[#EFFAFF]";
    case "dusk": return "from-[#F7A97F] via-[#FBC4A0] to-[#FDEBD3]";
    default: return "from-[#2C3E63] via-[#3A4A75] to-[#57689A]";
  }
}

/** Whole-room wall/floor tint that follows the time of day (wall 0–55%, floor below). */
function roomTheme(phase: string, sleeping: boolean): string {
  if (sleeping) return "linear-gradient(180deg,#453F5E 0%,#574F6E 55%,#7A5F4C 55.2%,#8A6F5C 100%)";
  switch (phase) {
    case "dawn": return "linear-gradient(180deg,#FDE3BC 0%,#FDEBD0 55%,#EFC394 55.2%,#E3B98C 100%)";
    case "dusk": return "linear-gradient(180deg,#FBC79E 0%,#FBD9B8 55%,#E3AA76 55.2%,#D69E6B 100%)";
    case "night": return "linear-gradient(180deg,#4A4468 0%,#5D5478 55%,#7A5F4C 55.2%,#8A6F5C 100%)";
    default: return "linear-gradient(180deg,#FFEFD9 0%,#FFF3E0 55%,#EFC9A0 55.2%,#E3B98C 100%)";
  }
}

const GARLAND: { x: number; y: number; color: string }[] = [
  { x: 14, y: 10, color: "#F2708A" },
  { x: 52, y: 21, color: "#F5B942" },
  { x: 90, y: 26, color: "#8FBF9F" },
  { x: 128, y: 21, color: "#A8D8EA" },
  { x: 162, y: 10, color: "#F59E6C" },
];

/** Lines the pet says when a piece of its room is tapped — every placed
 *  furniture piece answers with a little moment of its own. */
const ROOM_TAP_LINES: Record<string, string[]> = {
  plant: ["它凑过去闻了闻小绿植的叶子：嗯，今天的空气是青草味的。", "它给小绿植挪了挪位置，让它也能晒到太阳。"],
  lamp: ["小夜灯亮起来的时候，它说：这样，夜里就不会怕黑啦。", "它盯着夜灯看了好一会儿，眼睛里落进一颗小星星。"],
  bookshelf: ["它踮起脚抽出一本绘本，翻了两页，又郑重地放回去。", "书架上有一本它最喜欢的书，封面都被摸得软软的了。"],
  sunflower: ["它对着向日葵说了句悄悄话，花盘好像轻轻点了下头。", "向日葵朝着太阳，它朝着向日葵——都在朝喜欢的方向长大。"],
  swing: ["它爬上小秋千晃了晃，耳朵被风吹得飘起来，快乐得直哼哼。", "秋千晃呀晃，它说：再高一点，就能碰到云啦。"],
  rug: ["它在小地毯上打了个滚，把自己滚成一颗毛茸茸的球。", "地毯软软的，它踩了两脚，又心满意足地趴下了。"],
  tree: ["它顺着猫爬架爬到最高处，居高临下地宣布：这里，是我的瞭望塔！", "它在爬架的吊床上摊成一张饼，谁喊都不下来。"],
  house: ["星空小屋是它的秘密基地，钻进去，整个世界都安静了。", "它从小屋的窗户探出头：欢迎来到我的星星屋，要进来坐坐吗？"],
  cushion: ["它把垫子拍了拍，拍出一个最舒服的窝，邀请你一起靠着。", "垫子上还留着阳光的味道，它说这是全屋子最软的地方。"],
  wall: ["它仰头看着墙上的画：画里的小山，它还没去过呢。", "它数了数墙上的圆点：一、二、三……数着数着就困了。"],
  floor: ["它趴在地板上，把下巴搁在小爪子上，陪你一起发呆。", "地板被太阳晒得暖暖的，它翻了个身，晒完正面晒背面。"],
};

/** A tappable spot in the room scene. Functional spots carry a small
 *  icon chip so they read as buttons; quiet spots (decorative
 *  furniture) stay invisible and simply answer with a bubble line. */
function Hotspot({
  label, className, onClick, chip: Chip,
}: {
  label: string;
  className: string;
  onClick: () => void;
  chip?: LucideIcon;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute z-20 rounded-2xl transition active:scale-95 ${className}`}
    >
      {Chip && (
        <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)]/95 text-[var(--accent-strong)] shadow ring-1 ring-[var(--border)]" aria-hidden="true">
          <Chip className="h-3.5 w-3.5" />
        </span>
      )}
    </button>
  );
}

export function HomeView({
  state, catalog, onState, go,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
  go: (tab: "play" | "tasks" | "shop" | "profile") => void;
}) {
  const pet = state.pet as Pet;
  const [bubble, setBubble] = useState("你回来啦！我等你好久了。");
  const [, setBehavior] = useState<Behavior>("idle");
  const [anim, setAnim] = useState("");
  const [tempExpr, setTempExpr] = useState<PetExpression | null>(null);
  // Interaction particle bursts (hearts/stars), replayed by bumping the key.
  const [burstKey, setBurstKey] = useState(0);
  const burst = () => setBurstKey((k) => k + 1);
  // Gold-star burst, reserved for the personality-favourite snack moment.
  const [starKey, setStarKey] = useState(0);
  // Timers driving the post-confirmation feeding reaction chain.
  const chainTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    chainTimers.current.push(setTimeout(fn, ms));
  };
  const clearChain = () => {
    chainTimers.current.forEach((t) => clearTimeout(t));
    chainTimers.current = [];
  };
  useEffect(() => () => clearChain(), []);
  // Timestamps of recent successful pets, for the 3-in-a-row purr combo.
  const comboRef = useRef<number[]>([]);
  // Idle-behaviour crossfade + the occasional "worth a snapshot" chip.
  const [behaviorFade, setBehaviorFade] = useState(true);
  const [captureHint, setCaptureHint] = useState(false);
  // Share card opened from the "值得抓拍" chip: the behaviour line on
  // screen at that moment travels with it as a card-line candidate.
  const [showCard, setShowCard] = useState(false);
  const [cardLine, setCardLine] = useState("");
  // The first tail-chase is recorded server-side exactly once; this ref
  // (seeded from the album) keeps the client from even asking again.
  const chaseNotedRef = useRef(state.album.some((a) => a.kind === "first" && a.title === "第一次追尾巴"));
  const noteChaseRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (state.album.some((a) => a.kind === "first" && a.title === "第一次追尾巴")) {
      chaseNotedRef.current = true;
    }
  }, [state.album]);
  // One-time warm hints for the four care actions (feed/bath/pet/sleep):
  // shown once per action, dismissible, never blocking anything.
  type HintKind = "feed" | "bath" | "pet" | "sleep";
  const HINT_TEXT: Record<HintKind, string> = {
    feed: "第一次喂食完成！它记住的不只是味道，还有你蹲下来的样子。",
    bath: "第一次洗澡完成！香香软软的小家伙，心里也亮堂堂的。",
    pet: "第一次抚摸完成！你的手心，是它最安心的枕头。",
    sleep: "第一次哄睡完成！晚安，明天见——它会在梦里也等你。",
  };
  const [careHint, setCareHint] = useState<HintKind | null>(null);
  const maybeHint = (kind: HintKind) => {
    try {
      if (window.localStorage.getItem(`ycxw-hint-${kind}`) === "1") return;
      // Flagged the moment it is shown, not when it is dismissed: a hint
      // that gets replaced by another action's hint (or left open while
      // the player wanders off) still never appears a second time.
      window.localStorage.setItem(`ycxw-hint-${kind}`, "1");
    } catch { return; }
    setCareHint(kind);
  };
  const dismissCareHint = () => {
    if (careHint) {
      try { window.localStorage.setItem(`ycxw-hint-${careHint}`, "1"); } catch { /* private mode */ }
    }
    setCareHint(null);
  };
  // Pupil gaze: follows the most recent touch/click point in the room.
  const [look, setLook] = useState({ x: 0, y: 0 });
  const petBoxRef = useRef<HTMLDivElement>(null);
  const lookRef = useRef({ x: 0, y: 0 });
  const lookTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackLook = (clientX: number, clientY: number) => {
    const box = petBoxRef.current;
    if (!box || pet.sleeping) return;
    const r = box.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.42;
    const x = Math.max(-1, Math.min(1, (clientX - cx) / (r.width * 0.85)));
    const y = Math.max(-1, Math.min(1, (clientY - cy) / (r.height * 0.85)));
    if (Math.abs(x - lookRef.current.x) < 0.06 && Math.abs(y - lookRef.current.y) < 0.06) return;
    lookRef.current = { x, y };
    setLook({ x, y });
    if (lookTimer.current) clearTimeout(lookTimer.current);
    lookTimer.current = setTimeout(() => { lookRef.current = { x: 0, y: 0 }; setLook({ x: 0, y: 0 }); }, 3000);
  };
  /** A deliberate glance in one direction (at the bowl, out the window,
   *  pointedly away…) that drifts back to centre after a few seconds. */
  const glance = (x: number, y: number, ms = 3200) => {
    lookRef.current = { x, y };
    setLook({ x, y });
    if (lookTimer.current) clearTimeout(lookTimer.current);
    lookTimer.current = setTimeout(() => { lookRef.current = { x: 0, y: 0 }; setLook({ x: 0, y: 0 }); }, ms);
  };
  const [showFeed, setShowFeed] = useState(false);
  const [showBath, setShowBath] = useState(false);
  // The pet fetched its toy and is asking to play (the "陪它玩" chip).
  const [toyInvite, setToyInvite] = useState(false);
  // The hamster wheel is mid-run.
  const [wheelSpin, setWheelSpin] = useState(false);
  // The parrot's mimicry memory: the freshest word from your time
  // together (a food's name, "洗澡", "晚安"…), kept across sessions.
  const lastWordRef = useRef<string>("");
  useEffect(() => {
    try { lastWordRef.current = window.localStorage.getItem("ycxw-last-word") ?? ""; } catch { /* private mode */ }
  }, []);
  const rememberWord = (word: string) => {
    lastWordRef.current = word;
    try { window.localStorage.setItem("ycxw-last-word", word); } catch { /* private mode */ }
  };
  // Care modals: a walk in the park, a grooming session, the vet.
  const [showWalk, setShowWalk] = useState(false);
  const [showGroom, setShowGroom] = useState(false);
  const [showVet, setShowVet] = useState(false);
  // The photo booth: frames and poses for a keepsake snapshot.
  const [showPhoto, setShowPhoto] = useState(false);
  // Sound: the header speaker is a master mute — the generative music
  // starts by itself on the first tap anywhere (see sound.ts), and this
  // one button silences or restores everything, music and effects alike.
  const [soundOn, setSoundOn] = useState(false);
  useEffect(() => { setSoundOn(soundAudible()); }, []);
  // The welcome run: after the offline report is read and closed, the
  // pet races in from the door — tier scales with the absence length
  // (1 = a happy bounce-in, 2 = a full run, 3 = a run with stars).
  const [greetTier, setGreetTier] = useState(0);
  const reportMinutesRef = useRef(0);
  useEffect(() => {
    if (state.offlineReport) reportMinutesRef.current = state.offlineReport.minutes;
  }, [state.offlineReport]);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // One-time hint teaching new players that the pet itself is tappable.
  const [petHint, setPetHint] = useState(false);
  const dismissPetHint = () => {
    setPetHint(false);
    try { window.localStorage.setItem("ycxw-pet-hint", "1"); } catch { /* private mode */ }
  };
  useEffect(() => {
    let seen = true;
    try { seen = window.localStorage.getItem("ycxw-pet-hint") === "1"; } catch { seen = true; }
    if (seen) return;
    setPetHint(true);
    const t = setTimeout(() => {
      setPetHint(false);
      try { window.localStorage.setItem("ycxw-pet-hint", "1"); } catch { /* private mode */ }
    }, 7000);
    return () => clearTimeout(t);
  }, []);

  const flash = (expr: PetExpression | null, animClass: string, ms = 1600) => {
    setTempExpr(expr);
    setAnim(animClass);
    setTimeout(() => { setTempExpr(null); setAnim(""); }, ms);
  };
  const showToast = (text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3600);
  };

  // Dream talk: a shuffle bag over the catalog's 20 dream lines,
  // persisted in localStorage, so a full round of dreams passes before
  // any line repeats — across naps and sessions alike.
  const dreamBagRef = useRef<number[] | null>(null);
  const nextDreamLine = (): string => {
    const pool = catalog.dreamLines.length > 0 ? catalog.dreamLines : DREAM_FALLBACK;
    if (!dreamBagRef.current) {
      let stored: number[] = [];
      try {
        const raw = window.localStorage.getItem("ycxw-dream-bag");
        if (raw) stored = (JSON.parse(raw) as number[]).filter((i) => Number.isInteger(i) && i >= 0 && i < pool.length);
      } catch { stored = []; }
      dreamBagRef.current = stored;
    }
    const bag = dreamBagRef.current;
    if (bag.length === 0) {
      const all = pool.map((_, i) => i);
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = all[i] as number;
        all[i] = all[j] as number;
        all[j] = tmp;
      }
      bag.push(...all);
    }
    const idx = bag.pop() as number;
    try { window.localStorage.setItem("ycxw-dream-bag", JSON.stringify(bag)); } catch { /* private mode */ }
    return pool[idx] as string;
  };

  // Idle self-behaviour cycle: personality-weighted behaviours on a
  // randomised 5.5–11s rhythm (never a metronome), crossfading between
  // one little moment and the next.
  useEffect(() => {
    if (pet.sleeping) {
      setBubble(nextDreamLine());
      const t = setInterval(() => {
        setBubble(nextDreamLine());
      }, 7000);
      return () => clearInterval(t);
    }
    let cancelled = false;
    let outer: ReturnType<typeof setTimeout> | undefined;
    let inner: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      outer = setTimeout(() => {
        if (cancelled) return;
        setBehaviorFade(false);
        inner = setTimeout(() => {
          if (cancelled) return;
          const next = pickBehavior(pet.personality, pet.stage, {
            mood: pet.mood, energy: pet.energy, kind: pet.speciesId.split("-")[0] ?? "",
            hour: new Date().getHours(),
          });
          setBehavior(next);
          setToyInvite(next === "toy");
          // Plain idling speaks in the pet's own growth-stage voice,
          // widened by the shared extra pool; the named behaviours
          // keep their moment-specific lines.
          const lines = next === "idle"
            ? [...STAGE_IDLE_LINES[pet.stage], ...IDLE_EXTRA_LINES]
            : IDLE_BUBBLES[next] ?? IDLE_BUBBLES.idle;
          let line = lines[Math.floor(Math.random() * lines.length)] as string;
          // The six new companions speak in their own voices half the
          // time: the pool follows how they feel right now.
          const voice = catalog.species.find((s) => s.id === pet.speciesId)?.voice;
          if (voice && Math.random() < 0.55) {
            // Nocturnal companions speak in their night voice after
            // dark (20:00–06:00) — the chinchilla is wide awake and
            // the hedgehog is out on its night walk.
            const hourNow = new Date().getHours();
            const nightPool = (hourNow >= 20 || hourNow < 6) ? voice.night : undefined;
            const pool = nightPool && nightPool.length > 0 ? nightPool
              : pet.hunger < 35 ? voice.hungry
                : pet.energy < 30 ? voice.sleepy
                  : pet.mood >= 80 ? voice.happy
                    : voice.daily;
            if (pool.length > 0) line = pool[Math.floor(Math.random() * pool.length)] as string;
          }
          // The parrot is a mimic: now and then it proudly repeats a
          // word from your recent time together instead of its own line.
          if (pet.speciesId.startsWith("parrot") && lastWordRef.current && Math.random() < 0.4) {
            const word = lastWordRef.current;
            line = `「${word}！${word}！」——它把你说的话学去啦，还挺像模像样。`;
          }
          setBubble(line);
          if (next === "chase") {
            flash(null, "pet-spin", 950);
            if (!chaseNotedRef.current) {
              chaseNotedRef.current = true;
              noteChaseRef.current();
            }
          }
          else if (next === "stretch") flash(null, "pet-stretch", 1300);
          else if (next === "butterfly") flash("happy", "pet-bounce", 1200);
          else if (next === "doze") flash("sleepy", "", 2200);
          else if (next === "nuzzle") flash(null, "pet-nuzzle", 1400);
          else if (next === "bowl") glance(0.35, 1);
          else if (next === "aloof") glance(-1, -0.2);
          else if (next === "look") glance(0.8, -0.3);
          else if (next === "stumble") flash(null, "pet-stumble", 1150);
          else if (next === "hugtoy") flash("sleepy", "", 2600);
          else if (next === "hop") flash("happy", "pet-hop", 1050);
          else if (next === "circle") flash("happy", "pet-spin", 950);
          else if (next === "sunbathe") { flash("happy", "", 2400); glance(0.3, -0.6); }
          else if (next === "groom") flash(null, "pet-groom", 1400);
          else if (next === "doorwait") glance(1, 0.05);
          else if (next === "toy") flash("happy", "pet-bounce", 1300);
          else if (next === "zoomies") flash("happy", "pet-zoomies", 1650);
          else if (next === "follow") flash("happy", "pet-scamper", 1100);
          else if (next === "jumpup") flash("happy", "pet-hop", 1050);
          else if (next === "stash") flash("happy", "pet-zoomies", 1400);
          else if (next === "curlup") flash("sleepy", "pet-shake", 900);
          else if (next === "swimlook") { flash("happy", "", 2000); glance(0.2, 0.4); }
          else if (next === "wheel") {
            setWheelSpin(true);
            setTimeout(() => setWheelSpin(false), 2800);
          }
          setCaptureHint(
            (next === "butterfly" || next === "stretch" || next === "chase" || next === "nuzzle"
              || next === "hop" || next === "circle" || next === "stumble")
            && Math.random() < 0.4,
          );
          setBehaviorFade(true);
          schedule();
        }, 280);
      }, 5500 + Math.random() * 5500);
    };
    schedule();
    return () => {
      cancelled = true;
      if (outer) clearTimeout(outer);
      if (inner) clearTimeout(inner);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet.sleeping, pet.personality, pet.stage]);

  // Little-finds: when an interaction makes the pet present a treasure,
  // a gentle toast says so. New finds point at the album grid; repeats
  // just say it found another one.
  const showFind = (find: { name: string; isNew: boolean } | null) => {
    if (!find) return;
    sfx.bell();
    showToast(find.isNew
      ? `${pet.name}送了你${find.name}，已经收进小发现图鉴啦`
      : `${pet.name}又找到一个${find.name}，送给你啦`);
  };

  const feedMut = useMutation({
    mutationFn: async (foodId: string) => api.feed({ foodId }),
    onSuccess: (r, foodId) => {
      onState(r.state);
      setShowFeed(false);
      showFind(r.result.find);
      maybeHint("feed");
      sfx.crunch();
      const foodName = catalog.foods.find((f) => f.id === foodId)?.name;
      if (foodName) rememberWord(foodName);
      // The reaction chain plays ONLY now that the server has confirmed
      // the feed: smell it → eyes light up → scamper over → big bites →
      // satisfied squint, hearts drifting the whole way. A personality
      // favourite earns an extra round of gold stars at the end.
      clearChain();
      setTempExpr("normal");
      setAnim("pet-sniff");
      setBubble("（它闻到了！小鼻子一动一动的，香味藏不住啦）");
      later(() => { setTempExpr("happy"); setAnim(""); burst(); }, 500);
      later(() => { setAnim("pet-scamper"); }, 1000);
      later(() => { setTempExpr("eat"); setAnim("pet-dip"); burst(); }, 1550);
      later(() => {
        setTempExpr("happy");
        setAnim("");
        setBubble(r.result.message);
        burst();
        if (r.result.fav) setStarKey((k) => k + 1);
      }, 2400);
      later(() => { setTempExpr(null); }, 3400);
    },
    onError: (e) => showToast((e as Error).message),
  });
  const bathMut = useMutation({
    mutationFn: async (bubbles: number) => api.finishBath({ bubbles }),
    onSuccess: (r) => {
      onState(r.state);
      setBubble(r.result.message);
      flash("happy", "pet-bounce", 1600);
      burst();
      setShowBath(false);
      showFind(r.result.find);
      maybeHint("bath");
      sfx.chime();
      rememberWord("洗澡");
    },
    onError: (e) => showToast((e as Error).message),
  });
  const petMut = useMutation({
    mutationFn: async (part: "head" | "belly" | "chin") => api.petPart({ part }),
    onSuccess: (r, part) => {
      onState(r.state);
      setBubble(r.result.message);
      maybeHint("pet");
      // Each zone answers with its own little performance, and only once
      // the server has confirmed the pet.
      if (r.result.reaction === "roll") flash("love", "pet-roll", 1300);
      else if (part === "chin") flash("love", "pet-tiltup", 1200);
      else flash("happy", "", 1200);
      if (r.result.reaction === "purr" || r.result.reaction === "roll") sfx.purr();
      rememberWord("摸摸");
      burst();
      // Three pets in quick succession and it melts into a purr.
      const nowMs = Date.now();
      comboRef.current = comboRef.current.filter((t) => nowMs - t < 4000);
      comboRef.current.push(nowMs);
      if (comboRef.current.length >= 3) {
        comboRef.current = [];
        setTimeout(() => {
          flash("love", "pet-purr", 1500);
          setBubble("呼噜呼噜……它舒服得直打呼噜，整只都软成一团啦。");
        }, 550);
      }
      showFind(r.result.find);
    },
    onError: (e) => showToast((e as Error).message),
  });
  const sleepMut = useMutation({
    mutationFn: async (sleep: boolean) => api.toggleSleep({ sleep }),
    onSuccess: (r, sleep) => {
      onState(r.state);
      if (sleep) {
        // Eyes close slowly first (sleepy flash), breathing settles into
        // the calm sleeping pace, and the first dream-talk line slips out.
        flash("sleepy", "", 2400);
        setBubble(nextDreamLine());
        maybeHint("sleep");
        rememberWord("晚安");
      } else {
        const wakePool = STAGE_WAKE_LINES[pet.stage];
        setBubble(wakePool[Math.floor(Date.now() / 1000) % wakePool.length] as string);
        flash("happy", "pet-stretch", 1300);
      }
    },
    onError: (e) => showToast((e as Error).message),
  });
  const [showVisitor, setShowVisitor] = useState(false);
  const greetMut = useMutation({
    mutationFn: async () => api.greetVisitor({}),
    onSuccess: (r) => {
      onState(r.state);
      setShowVisitor(false);
      showToast(r.result.keepsake
        ? `${r.result.gift} 还收到了老朋友的专属纪念品「${r.result.keepsake}」！`
        : r.result.gift);
      setBubble("有新朋友来玩，我超开心的！");
      flash("happy", "pet-bounce", 1400);
      burst();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const deferMut = useMutation({
    mutationFn: async () => api.deferVisitor({}),
    onSuccess: (r) => {
      onState(r.state);
      setShowVisitor(false);
      showToast("礼物放进门口的小篮子啦，下次打开小窝随时可以收");
    },
    onError: (e) => showToast((e as Error).message),
  });
  const collectMut = useMutation({
    mutationFn: async () => api.collectBasket({}),
    onSuccess: (r) => {
      onState(r.state);
      const extra = r.result.keepsakes.length > 0
        ? ` 还收到了老朋友的专属纪念品「${r.result.keepsakes.join("」「")}」！`
        : "";
      showToast((r.result.messages[0] ?? "礼物都收好啦") + extra);
      setBubble("朋友们的心意都收好啦，我超开心的！");
      flash("happy", "pet-bounce", 1400);
      burst();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const noteChaseMut = useMutation({
    mutationFn: async () => api.noteChase({}),
    onSuccess: (r) => onState(r.state),
  });
  noteChaseRef.current = () => noteChaseMut.mutate();
  // "Watch the world outside together": the home screen's gentle way to
  // spend a window moment with the pet — it also feeds the weekly goal
  // when this week's goal happens to be the window one.
  const noteWindowMut = useMutation({
    mutationFn: async () => api.noteWindow({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissWeeklyMut = useMutation({
    mutationFn: async () => api.dismissWeeklyDone({}),
    onSuccess: (r) => onState(r.state),
  });
  // Daily-task rewards can be claimed right from the home screen's
  // task card — no trip to the tasks tab needed.
  const claimMut = useMutation({
    mutationFn: async (taskId: string) => api.claimTask({ taskId }),
    onSuccess: (r) => {
      onState(r.state);
      showToast("任务奖励到账啦，骨头币收好咯");
    },
    onError: (e) => showToast((e as Error).message),
  });
  const dismissWishMut = useMutation({
    mutationFn: async () => api.dismissWishDone({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissAchievementMut = useMutation({
    mutationFn: async () => api.dismissAchievement({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissMut = useMutation({
    mutationFn: async () => api.dismissReport({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissMissMut = useMutation({
    mutationFn: async () => api.dismissMiss({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissFindMut = useMutation({
    mutationFn: async () => api.dismissFind({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissGreetingMut = useMutation({
    mutationFn: async () => api.dismissGreeting({}),
    onSuccess: (r) => onState(r.state),
  });
  const dismissStageUpMut = useMutation({
    mutationFn: async () => api.dismissStageUp({}),
    onSuccess: (r) => onState(r.state),
  });
  // Favourite recipes: trying a pairing either plays its special scene
  // (animation + its own bubble line, plus a toast the first time the
  // limited keepsake lands in the album) or answers with the server's
  // vague warm nudge — the pairing itself is never spelled out.
  const recipeMut = useMutation({
    mutationFn: async (recipeId: string) => api.tryRecipe({ recipeId }),
    onSuccess: (r) => {
      onState(r.state);
      setBubble(r.result.line);
      if (r.result.anim === "feast") { flash("eat", "pet-dip", 1400); burst(); }
      else if (r.result.anim === "nap") flash("sleepy", "", 3400);
      else { flash("happy", "pet-bounce", 1700); burst(); }
      showToast(r.result.find.isNew
        ? `「${r.result.eventTitle}」！限定小发现「${r.result.find.name}」收进图鉴啦`
        : `「${r.result.eventTitle}」！「${r.result.find.name}」已经在图鉴里啦，这次是纯开心`);
    },
    onError: (e) => showToast((e as Error).message),
  });
  const storyMut = useMutation({
    mutationFn: async () => api.tellStory({}),
    onSuccess: (r) => {
      onState(r.state);
      setBubble(r.result.story);
      flash("sleepy", "", 3200);
    },
    onError: (e) => showToast((e as Error).message),
  });
  // Cold care: warm water first, then the tiny pill — after the pill the
  // pet is all better and says thank you with a happy bounce.
  const careSickMut = useMutation({
    mutationFn: async (step: "water" | "pill") => api.careSick({ step }),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      if (r.result.cured) {
        flash("happy", "pet-bounce", 1500);
        burst();
        setBubble("我好起来啦！鼻子不痒了，浑身都轻快——谢谢你照顾我。");
      } else {
        setBubble("温水喝下去，喉咙暖暖的……再吃一颗小药丸，我就能好起来啦。");
      }
    },
    onError: (e) => showToast((e as Error).message),
  });
  // Special-day celebration: cake shared, crown on, day made.
  const celebrateMut = useMutation({
    mutationFn: async () => api.celebrate({}),
    onSuccess: (r) => {
      onState(r.state);
      setBubble(r.result.message);
      flash("surprised", "pet-bounce", 1600);
      burst();
      setStarKey((k) => k + 1);
      sfx.chime();
    },
    onError: (e) => showToast((e as Error).message),
  });

  const specialMut = useMutation({
    mutationFn: async (kind: "swim" | "sunbathe" | "tank" | "waterchange" | "sandbath") => api.specialInteract({ kind }),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      setBubble(r.result.message);
      flash("happy", "pet-bounce", 1500);
      burst();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const hibernationMut = useMutation({
    mutationFn: async () => api.wakeHibernation({}),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.message);
      setBubble(r.result.message);
      flash("happy", "pet-stretch", 1500);
      burst();
    },
    onError: (e) => showToast((e as Error).message),
  });
  const stashMut = useMutation({
    mutationFn: async () => api.collectStash({}),
    onSuccess: (r) => {
      onState(r.state);
      showToast(r.result.messages[0] ?? "秘密小窝打开啦");
      setBubble("嘿嘿，被你发现啦……那些都是我想你的时候，悄悄收藏的宝贝。");
      flash("happy", "pet-bounce", 1400);
      burst();
    },
    onError: (e) => showToast((e as Error).message),
  });

  // While the pet has a cold, it sneezes now and then — a small shake,
  // a soft "choo", and a sniffly bubble line. Never while sleeping.
  useEffect(() => {
    if (!pet.sick || pet.sleeping) return;
    const lines = [
      "阿嚏！……鼻子有点痒痒的，喝点温水就会好啦。",
      "阿——阿嚏！我没事的，就是鼻子想打个小报告。",
      "（揉了揉鼻子）有点想打喷嚏……陪我待一会儿就好。",
    ];
    let i = 0;
    const t = setInterval(() => {
      flash("sick", "pet-sneeze", 750);
      sfx.sneeze();
      setBubble(lines[i % lines.length] as string);
      i += 1;
    }, 11000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet.sick, pet.sleeping]);

  // Reunion moment: after a long absence the pet's bubble becomes a
  // "miss you" line and a gentle toast names the reunion reward. Shown
  // once per return — the server line is cleared as soon as we've read it.
  const missShownRef = useRef(false);
  useEffect(() => {
    if (!state.miss || missShownRef.current) return;
    missShownRef.current = true;
    if (!pet.sleeping) setBubble(state.miss);
    showToast(`重逢奖励：亲密度 +2 · ${pet.name}把想念都攒成了更喜欢你`);
    dismissMissMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.miss]);

  // Time-of-day greeting: the first open inside a day-period gets one
  // warm greeting bubble with a matching little animation (a big stretch
  // in the morning, a sleepy yawn at night). It waits its turn behind the
  // return's main messages (offline report, miss-you line), shows once,
  // then clears itself — afterwards the normal idle bubble rotation runs.
  const greetingShownRef = useRef(false);
  useEffect(() => {
    if (!state.greeting) { greetingShownRef.current = false; return; }
    if (state.offlineReport || state.miss || greetingShownRef.current) return;
    // A sleeping pet keeps its greeting unopened: it is only shown (and
    // only then dismissed) once the pet is awake to say it.
    if (pet.sleeping) return;
    greetingShownRef.current = true;
    const g = state.greeting;
    setBubble(g.line);
    if (g.kind === "morning") flash("happy", "pet-stretch", 1400);
    else if (g.kind === "night") flash("sleepy", "", 3200);
    else if (g.kind === "day") flash("happy", "", 1500);
    dismissGreetingMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.greeting, state.offlineReport, state.miss, pet.sleeping]);

  // A find the pet picked up while the owner was away is presented once
  // the return's main message (offline report, then the miss-you line,
  // then any time-of-day greeting) has had the stage — it waits its turn,
  // then clears itself.
  const findShownRef = useRef(false);  useEffect(() => {
    if (!state.pendingFind) { findShownRef.current = false; return; }
    if (state.offlineReport || state.miss || state.greeting || findShownRef.current) return;
    findShownRef.current = true;
    const f = state.pendingFind;
    showToast(f.isNew
      ? `你不在的时候，${pet.name}捡到了${f.name}，送给你啦`
      : `${pet.name}又找到一个${f.name}，送给你啦`);
    if (!pet.sleeping) setBubble(`这个送给你！是我散步的时候找到的宝贝。`);
    dismissFindMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingFind, state.offlineReport, state.miss, state.greeting]);

  // Stage-up celebration: the day the pet grows into a new stage, the
  // first open plays a one-off "长大啦" moment — the pet spins with a
  // little leap, gold stars burst, a banner names the new stage and the
  // title it earned, and the bubble speaks. It waits its turn behind
  // the return's main messages (offline report, miss-you line), then
  // dismisses itself server-side so it can never play twice.
  const [growUp, setGrowUp] = useState(false);
  const [growInfo, setGrowInfo] = useState<{ stage: Pet["stage"]; titleName: string } | null>(null);
  const growShownRef = useRef(false);
  useEffect(() => {
    if (!state.pendingStageUp) { growShownRef.current = false; return; }
    if (state.offlineReport || state.miss || growShownRef.current) return;
    // A sleeping pet keeps its celebration unopened until it wakes.
    if (pet.sleeping) return;
    growShownRef.current = true;
    const up = state.pendingStageUp;
    setGrowInfo(up);
    setGrowUp(true);
    setAnim("pet-grow");
    setStarKey((k) => k + 1);
    setBubble(`长大啦！我进入${STAGE_LABEL[up.stage]}啦——谢谢你陪我长大。`);
    // No cleanup on purpose: dismissing flips pendingStageUp to null
    // and re-runs this effect almost immediately, and the banner must
    // still live out its full moment before fading.
    setTimeout(() => { setGrowUp(false); setAnim(""); }, 4600);
    dismissStageUpMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingStageUp, state.offlineReport, state.miss, pet.sleeping]);

  // Weekly goal completion: a one-shot celebration toast, cleared as
  // soon as it has been shown — the keepsake itself lives in the album.
  const weeklyShownRef = useRef(false);
  useEffect(() => {
    if (!state.pendingWeeklyDone) { weeklyShownRef.current = false; return; }
    if (weeklyShownRef.current) return;
    weeklyShownRef.current = true;
    showToast(state.pendingWeeklyDone);
    dismissWeeklyMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingWeeklyDone]);

  // Wish fulfilled: a one-shot celebration — toast, a happy bounce and
  // a burst of stars — cleared as soon as it has been shown. The
  // keepsake itself lives in the album as 「实现心愿」.
  const wishShownRef = useRef(false);
  useEffect(() => {
    if (!state.pendingWishDone) { wishShownRef.current = false; return; }
    if (wishShownRef.current) return;
    wishShownRef.current = true;
    showToast(state.pendingWishDone);
    if (!pet.sleeping) {
      flash("happy", "pet-bounce", 1500);
      setStarKey((k) => k + 1);
    }
    dismissWishMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingWishDone]);

  // Achievement unlocked: a one-shot golden celebration on the home
  // screen; the wall itself lives on the pet's page.
  const achievementShownRef = useRef(false);
  useEffect(() => {
    if (!state.pendingAchievement) { achievementShownRef.current = false; return; }
    if (achievementShownRef.current) return;
    achievementShownRef.current = true;
    showToast(`成就达成 · ${state.pendingAchievement}！纪念册的金色里程碑里，已经记下这一刻啦`);
    if (!pet.sleeping) setStarKey((k) => k + 1);
    dismissAchievementMut.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pendingAchievement]);

  const phase = dayPhase();
  const night = phase === "night" || pet.sleeping;
  // Window weather: seeded by the calendar date, so the whole day
  // shares one sky — sun, cloud, a little rain, or (in winter) snow.
  const weather = weatherOf(new Date());
  const season = seasonOf(new Date());
  // The sun's warm spot on the floorboards, drifting with the hour.
  const sunSpotLeft = (() => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    if (h < 6 || h > 19) return null;
    return 14 + ((h - 6) / 13) * 52;
  })();
  // Mood at a glance: the room itself tints softly with the dominant need,
  // so the pet's state reads before any number does.
  const moodTint = pet.sleeping || pet.energy < 30
    ? "rgba(149,128,219,0.20)" // sleepy: soft lavender
    : pet.hunger < 35
      ? "rgba(242,112,138,0.18)" // hungry: warm pink
      : pet.clean < 35
        ? "rgba(148,116,80,0.16)" // grubby: faint grey-brown
        : pet.mood >= 85
          ? "rgba(255,197,66,0.20)" // delighted: bright warm yellow
          : "rgba(255,255,255,0)";
  const pace: PetPace = pet.sleeping || pet.energy < 30 ? "calm" : pet.mood >= 85 ? "lively" : "normal";
  const expr: PetExpression = tempExpr ?? (
    pet.sleeping ? "sleeping"
      : pet.sick ? "sick"
        : state.miss ? "miss"
          : pet.hunger < 35 ? "hungry"
            : pet.clean < 35 ? "dirty"
              : pet.energy < 30 ? "sleepy"
                : "normal"
  );
  const placed = state.placedDecor;
  const weeklyDef = state.weekly
    ? catalog.weeklyGoals.find((g) => g.id === state.weekly?.goalId)
    : undefined;
  const tasksDone = catalog.tasks.filter((t) => (state.daily.progress[t.id] ?? 0) >= t.target).length;
  const claimable = catalog.tasks.filter(
    (t) => (state.daily.progress[t.id] ?? 0) >= t.target && !state.daily.claimed.includes(t.id),
  ).length;
  const foodsInBag = catalog.foods.filter((f) => (state.inventory[f.id] ?? 0) > 0);
  const petFavFoodId = catalog.species.find((s) => s.id === pet.speciesId)?.favFood;
  const statusText = pet.sleeping
    ? "睡得正香"
    : pet.sick ? "有点小感冒"
      : state.pendingCelebration ? "今天是特别的日子"
        : pet.hunger < 35 ? "肚子有点饿"
      : pet.clean < 35 ? "想洗香香澡"
        : pet.energy < 30 ? "有点困啦"
          : pet.mood >= 85 ? "心情超好"
            : "状态不错";

  // ---- Home-hub derived data (all read straight from server state) ----
  const speciesKind = pet.speciesId.split("-")[0] ?? "";
  /** A tapped piece of the room answers with one of its own lines. */
  const roomLine = (key: string) => {
    const pool = ROOM_TAP_LINES[key] ?? ROOM_TAP_LINES.floor ?? ["它开心地看着你。"];
    setBubble(pool[Math.floor(Math.random() * pool.length)] as string);
  };
  /** The window moment: for the land turtle it IS sunbathing time;
   *  for everyone else a quiet look outside together (which also feeds
   *  the weekly window goal and a window wish). */
  const windowMoment = () => {
    if (pet.sleeping) { showToast("嘘，它睡得正香，窗外的风景等它醒来再看"); return; }
    if (speciesKind === "turtle") { specialMut.mutate("sunbathe"); return; }
    noteWindowMut.mutate();
    setBehavior("look");
    glance(0.8, -0.3);
    const lines = IDLE_BUBBLES.look;
    setBubble(lines[Math.floor(Math.random() * lines.length)] as string);
  };
  /** Today's care headline: the pet's most pressing need right now and
   *  the one-tap way to answer it. */
  const needInfo: { line: string; btn: string; act: () => void } = (() => {
    if (pet.sleeping) return { line: `${pet.name}睡得正香，呼吸轻轻的——让它好好睡一觉吧。`, btn: "轻轻叫醒它", act: () => sleepMut.mutate(false) };
    if (pet.sick) return { line: `${pet.name}有点小感冒，喂温水、吃药丸，照顾它好起来。`, btn: "喂一杯温水", act: () => { if (!pet.sick?.watered) careSickMut.mutate("water"); else if (!pet.sick?.pilled) careSickMut.mutate("pill"); } };
    if (pet.hunger <= pet.clean && pet.hunger <= pet.energy && pet.hunger < 60) return { line: `${pet.name}有点饿了，食盆在眼巴巴地等它。`, btn: "去喂食", act: () => setShowFeed(true) };
    if (pet.clean < 60) return { line: `${pet.name}身上有点灰扑扑的，想洗个香香的澡。`, btn: speciesKind === "chinchilla" ? "去沙浴" : speciesKind === "goldfish" ? "去换水" : "去洗澡", act: () => setShowBath(true) };
    if (pet.energy < 40) return { line: `${pet.name}困得直点头，想你哄它睡一会儿。`, btn: "哄它睡觉", act: () => sleepMut.mutate(true) };
    if (pet.mood < 60) return { line: `${pet.name}有点闷闷的，陪它玩一局就会开心起来。`, btn: "陪它玩", act: () => go("play") };
    if (pet.health < 70) return { line: `${pet.name}的健康可以慢慢补，不用着急——去医院做个小检查，听听医生怎么说吧。`, btn: "去宠物医院", act: () => setShowVet(true) };
    return { line: `${pet.name}状态满格，吃饱喝足，就差你陪它玩啦。`, btn: "陪它玩一会儿", act: () => go("play") };
  })();
  /** Days until the next special day (birthday if one was chosen, else
   *  the adoption anniversary), counted on the viewer's calendar. */
  const specialDay: { label: string; days: number } = (() => {
    const md = pet.birthday ?? `${`${pet.adoptedAt ? new Date(pet.adoptedAt).getMonth() + 1 : 1}`.padStart(2, "0")}-${`${new Date(pet.adoptedAt).getDate()}`.padStart(2, "0")}`;
    const [mm = 1, dd = 1] = md.split("-").map(Number);
    const nowD = new Date();
    const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    let target = new Date(nowD.getFullYear(), mm - 1, dd);
    if (startOf(target) < startOf(nowD)) target = new Date(nowD.getFullYear() + 1, mm - 1, dd);
    const days = Math.round((startOf(target) - startOf(nowD)) / 86400000);
    return { label: pet.birthday ? "生日" : "领养纪念日", days };
  })();
  /** Days left in the current growth stage (turtle stages run longer). */
  const stageDaysLeft: number | null = (() => {
    if (pet.stage === "adult") return null;
    const daysFloat = (Date.now() - pet.adoptedAt) / 86400000;
    const bounds = pet.speciesId === "turtle-land"
      ? { baby: 6, juvenile: 14 }
      : { baby: 3, juvenile: 7 };
    return Math.max(1, Math.ceil(bounds[pet.stage] - daysFloat));
  })();
  const totalFindKinds = catalog.treasures.length + catalog.giftTreasures.length + catalog.weeklyMemories.length;
  const latestDiary = state.diary[0];
  /** The wish card's one-tap way to make the wish come true. */
  const wishAct = () => {
    if (!state.wish || state.wish.done) return;
    if (pet.sleeping) { showToast("嘘，它睡着啦，心愿等它醒来再实现"); return; }
    switch (state.wish.kind) {
      case "food": setShowFeed(true); break;
      case "brush": setShowGroom(true); break;
      case "bath": setShowBath(true); break;
      case "pet": setBubble("点一点我的头、下巴和肚子试试——心愿正在实现中哦。"); break;
      case "play": go("play"); break;
      case "walk": setShowWalk(true); break;
      case "window": windowMoment(); break;
      case "sleep": sleepMut.mutate(true); break;
      case "special":
        if (speciesKind === "duck") specialMut.mutate("swim");
        else if (speciesKind === "turtle") specialMut.mutate("sunbathe");
        else if (speciesKind === "goldfish") specialMut.mutate("tank");
        else if (speciesKind === "chinchilla") specialMut.mutate("sandbath");
        break;
      default: break;
    }
  };
  const wishBtnLabel = state.wish
    ? state.wish.kind === "food" ? "去喂它想吃的"
      : state.wish.kind === "brush" ? "去梳梳毛"
        : state.wish.kind === "pet" ? "去摸摸它"
          : state.wish.kind === "play" ? "去玩一局"
            : state.wish.kind === "bath" ? "去洗香香"
              : state.wish.kind === "walk" ? "去散步"
                : state.wish.kind === "window" ? "陪它看窗外"
                  : state.wish.kind === "sleep" ? "哄它睡觉"
                    : "陪它专属时光"
    : "";
  const todayLabel = (() => {
    const d = new Date();
    const h = d.getHours();
    const greet = h < 5 ? "夜深了" : h < 9 ? "早上好" : h < 12 ? "上午好" : h < 14 ? "中午好" : h < 18 ? "下午好" : h < 23 ? "晚上好" : "夜深了";
    return `${d.getMonth() + 1}月${d.getDate()}日 · ${greet}`;
  })();

  return (
    <div className="mx-auto max-w-md px-4 pb-6"
      onPointerMove={(e) => trackLook(e.clientX, e.clientY)}
      onPointerDown={(e) => { trackLook(e.clientX, e.clientY); unlockAudio(); }}>
      {/* header row: a slim always-on status bar — date and greeting,
          the pet's name and bond, coins, sound, and the photo booth */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <p className="text-[11px] font-semibold text-[var(--dim)]">{todayLabel}</p>
          <p className="font-display text-xl leading-tight text-[var(--text)]">{pet.name}的小窝</p>
          <p className="text-xs text-[var(--dim)]">陪伴第 {pet.daysTogether} 天 · 亲密度 Lv{pet.intimacyLevel}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-[var(--sage)]/25 px-2 py-0.5 text-[11px] font-semibold text-[var(--text)] ring-1 ring-[var(--sage)]/50">
              {STAGE_LABEL[pet.stage]}
            </span>
            <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-strong)] ring-1 ring-[var(--border)]">
              现在：{statusText}
            </span>
            {claimable > 0 && (
              <button
                type="button"
                onClick={() => go("tasks")}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm transition active:scale-95"
              >
                <Gift className="h-3 w-3" aria-hidden="true" /> {claimable} 份奖励可领
              </button>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPhoto(true)}
            aria-label={`给${pet.name}拍照`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent-strong)] shadow-sm ring-1 ring-[var(--border)] transition active:scale-95"
          >
            <Camera className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setSoundOn(toggleMasterMute())}
            aria-label={soundOn ? "静音：关掉小窝的音乐和声音" : "打开小窝的音乐和声音"}
            aria-pressed={soundOn}
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm ring-1 transition active:scale-95 ${soundOn ? "bg-[var(--accent)] text-white ring-[var(--accent)]" : "bg-[var(--surface)] text-[var(--dim)] ring-[var(--border)]"}`}
          >
            {soundOn ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
          </button>
          <CoinBadge coins={state.coins} />
        </div>
      </div>

      {/* Room scene — the room itself is tappable: furniture answers
          with bubble lines, and the working spots (bowl, door, window,
          bed, tub, toybox, fishtank) jump straight to their action */}
      <div className="relative mt-3 overflow-hidden rounded-[2rem] shadow-md ring-1 ring-[var(--border)]"
        style={{ background: roomTheme(phase, pet.sleeping) }}
        onClick={(e) => {
          // A tap on the bare wall or floorboards (every decoration
          // layer is pointer-events-none, so those taps land here).
          if (e.target === e.currentTarget && !pet.sleeping) roomLine(Math.random() < 0.5 ? "wall" : "floor");
        }}>
        {/* wallpaper dots, floor planks, baseboard */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%]" aria-hidden="true"
          style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 1.6px, transparent 1.7px)", backgroundSize: "22px 22px", opacity: night ? 0.14 : 0.35 }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%]" aria-hidden="true"
          style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(120,80,40,0.10) 0 2px, transparent 2px 58px), repeating-linear-gradient(0deg, rgba(120,80,40,0.05) 0 2px, transparent 2px 26px)" }} />
        <div className="pointer-events-none absolute inset-x-0 top-[55%] h-1.5 bg-white/45 shadow-sm" aria-hidden="true" />
        {/* mood ambience wash: the whole room breathes with the pet's state */}
        <div className="pointer-events-none absolute inset-0 transition-colors duration-1000" aria-hidden="true"
          style={{ backgroundColor: moodTint }} />
        {/* the sun's warm pool on the floorboards, drifting across the
            room as the day goes by (hidden under rain clouds) */}
        {!night && sunSpotLeft !== null && weather !== "rain" && (
          <div className="pointer-events-none absolute bottom-[13%] h-10 w-32 rounded-[50%] blur-md transition-all duration-1000" aria-hidden="true"
            style={{ left: `${sunSpotLeft}%`, background: "radial-gradient(ellipse at center, rgba(255,214,120,0.55), rgba(255,214,120,0))" }} />
        )}
        {/* window */}
        <div className={`absolute left-4 top-4 h-32 w-36 overflow-hidden rounded-2xl bg-gradient-to-b ${skyClass(phase, pet.sleeping)} ring-4 ring-[#C89B72]`}>
          <div className="absolute inset-x-0 top-0 z-10 h-3.5 bg-[#F2708A]/75" aria-hidden="true" />
          <div className="absolute left-0 top-0 z-10 h-full w-3 bg-gradient-to-r from-[#F2708A]/60 to-transparent" aria-hidden="true" />
          <div className="absolute right-0 top-0 z-10 h-full w-3 bg-gradient-to-l from-[#F2708A]/60 to-transparent" aria-hidden="true" />
          {night ? (
            <>
              <span className="absolute right-4 top-3 h-8 w-8 rounded-full bg-[#FFE9A8] shadow-[0_0_18px_6px_rgba(255,233,168,0.55)]" />
              {[...Array(10)].map((_, i) => (
                <span key={i} className="twinkle absolute h-1 w-1 rounded-full bg-white" style={{ left: `${(i * 37) % 90 + 4}%`, top: `${(i * 23) % 55 + 4}%`, animationDelay: `${i * 0.4}s` }} />
              ))}
            </>
          ) : (
            <>
              <span className="absolute left-4 top-3 h-9 w-9 rounded-full bg-[#FFD93D] shadow-[0_0_16px_5px_rgba(255,217,61,0.5)]" />
              <span className="absolute left-16 top-6 h-4 w-12 rounded-full bg-white/85" />
              <span className="absolute left-24 top-12 h-3.5 w-10 rounded-full bg-white/70" />
            </>
          )}
          {/* the day's weather, on the glass */}
          {!night && weather === "cloudy" && (
            <>
              <span className="absolute left-8 top-9 h-4 w-16 rounded-full bg-white/60" aria-hidden="true" />
              <span className="absolute left-20 top-16 h-3.5 w-12 rounded-full bg-white/50" aria-hidden="true" />
            </>
          )}
          {!night && weather === "rain" && (
            <>
              <span className="absolute left-6 top-4 h-4 w-16 rounded-full bg-[#8FA8BC]/70" aria-hidden="true" />
              <span className="absolute left-16 top-8 h-3.5 w-12 rounded-full bg-[#8FA8BC]/60" aria-hidden="true" />
              {[...Array(7)].map((_, i) => (
                <span key={i} className="rain-drop" style={{ left: `${8 + (i * 13) % 84}%`, top: `${(i * 17) % 30}%`, height: `${9 + (i % 3) * 3}px`, animationDelay: `${i * 0.16}s` }} aria-hidden="true" />
              ))}
            </>
          )}
          {!night && weather === "snow" && (
            <>
              {[...Array(9)].map((_, i) => (
                <span key={i} className="snow-dot" style={{ left: `${6 + (i * 11) % 86}%`, top: `${(i * 13) % 24}%`, width: `${3 + (i % 3)}px`, height: `${3 + (i % 3)}px`, animationDelay: `${i * 0.42}s` }} aria-hidden="true" />
              ))}
            </>
          )}
          {!night && season === "autumn" && weather !== "rain" && (
            <>
              {[...Array(3)].map((_, i) => (
                <span key={i} className="leaf-drift" style={{ left: `${30 + i * 26}%`, top: `${4 + i * 6}%`, width: "7px", height: "7px", background: i === 1 ? "#E8975A" : "#D9A45F", animationDelay: `${i * 1.7}s` }} aria-hidden="true" />
              ))}
            </>
          )}
          {!night && season === "spring" && weather === "sunny" && (
            <>
              {[...Array(3)].map((_, i) => (
                <span key={i} className="leaf-drift" style={{ left: `${24 + i * 28}%`, top: `${2 + i * 5}%`, width: "6px", height: "6px", background: "#F9C6D3", animationDelay: `${i * 1.9}s` }} aria-hidden="true" />
              ))}
            </>
          )}
          {/* snow settles on the sill in winter, whatever the sky is doing */}
          {season === "winter" && (
            <span className="absolute bottom-2 left-0 right-0 h-1.5 bg-white/85" aria-hidden="true" />
          )}
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-[#C89B72]" />
        </div>
        {/* garland */}
        <svg viewBox="0 0 200 42" className="pointer-events-none absolute right-2 top-1.5 w-[46%]" aria-hidden="true">
          <path d="M 2 3 Q 100 36 198 3" fill="none" stroke="rgba(120,80,50,0.35)" strokeWidth="1.6" />
          {GARLAND.map((g) => (
            <polygon key={g.x} points={`${g.x},${g.y} ${g.x + 22},${g.y + 3} ${g.x + 11},${g.y + 21}`} fill={g.color} opacity="0.9" />
          ))}
        </svg>
        {!night && (
          <>
            <Sparkles className="twinkle absolute left-[48%] top-12 h-4 w-4 text-[#E8A33D]" aria-hidden="true" />
            <Sparkles className="twinkle absolute left-[55%] top-28 h-3 w-3 text-[#F2708A]" style={{ animationDelay: "0.8s" }} aria-hidden="true" />
          </>
        )}
        {/* special day: extra bunting and two balloons dress the room */}
        {state.pendingCelebration && (
          <>
            <svg viewBox="0 0 200 42" className="pointer-events-none absolute left-2 top-10 w-[42%]" aria-hidden="true">
              <path d="M 2 3 Q 100 32 198 3" fill="none" stroke="rgba(120,80,50,0.35)" strokeWidth="1.6" />
              {GARLAND.map((g) => (
                <polygon key={g.x} points={`${g.x},${g.y} ${g.x + 22},${g.y + 3} ${g.x + 11},${g.y + 21}`} fill={g.color} opacity="0.9" />
              ))}
            </svg>
            <span className="note-float absolute right-[21%] top-24 flex flex-col items-center" aria-hidden="true">
              <span className="h-9 w-7 rounded-[50%] bg-[#F2708A] shadow-inner" />
              <span className="h-6 w-px bg-[#a08b76]" />
            </span>
            <span className="note-float absolute right-[14%] top-28 flex flex-col items-center" style={{ animationDelay: "0.7s" }} aria-hidden="true">
              <span className="h-8 w-6 rounded-[50%] bg-[#F5B942] shadow-inner" />
              <span className="h-5 w-px bg-[#a08b76]" />
            </span>
          </>
        )}
        {/* the front door, on the left wall under the window — the
            way out to the park */}
        <div className="pointer-events-none absolute left-3 top-[9.4rem] h-[5.2rem] w-[2.9rem]" aria-hidden="true">
          <div className="h-full w-full rounded-t-full shadow-inner ring-2 ring-[#A9743F]" style={{ background: "linear-gradient(180deg,#C98D54,#B57A44)" }}>
            <div className="mx-auto mt-3 h-[3.4rem] w-[1.7rem] rounded-t-full ring-2 ring-[#A9743F]/70" style={{ background: "linear-gradient(180deg,rgba(255,244,214,0.5),rgba(255,244,214,0.15))" }} />
          </div>
          <span className="absolute right-1 top-[2.6rem] h-2 w-2 rounded-full bg-[#F5B942] shadow ring-1 ring-[#A9743F]" />
        </div>
        {/* a plain food bowl lives by the pet until the rainbow bowl
            is bought and placed in the same spot */}
        {!placed.includes("bowl-rainbow") && (
          <div className="pointer-events-none absolute bottom-2 left-[46%] w-16" aria-hidden="true">
            <svg viewBox="0 0 64 28" className="h-full w-full drop-shadow-sm">
              <ellipse cx={32} cy={24} rx={26} ry={3.4} fill="rgba(120,80,40,0.18)" />
              <path d="M 6 10 L 58 10 L 52 22 Q 32 27 12 22 Z" fill="#7FB6CC" />
              <ellipse cx={32} cy={10} rx={26} ry={5} fill="#A8D8EA" />
              <ellipse cx={32} cy={10.5} rx={19} ry={3.4} fill="#C97B4A" />
              <circle cx={24} cy={10} r={2.4} fill="#A85F33" /><circle cx={33} cy={11.4} r={2.4} fill="#A85F33" /><circle cx={41} cy={9.8} r={2.4} fill="#A85F33" />
            </svg>
          </div>
        )}
        {/* the little wash basin, waiting on the floor */}
        <div className="pointer-events-none absolute bottom-1 left-[68%] w-12" aria-hidden="true">
          <svg viewBox="0 0 48 26" className="h-full w-full drop-shadow-sm">
            <ellipse cx={24} cy={22.6} rx={19} ry={2.8} fill="rgba(120,80,40,0.16)" />
            <path d="M 4 9 L 44 9 L 40 20 Q 24 24.4 8 20 Z" fill="#F2A7BC" />
            <ellipse cx={24} cy={9} rx={20} ry={4.2} fill="#FBDCE6" />
            <ellipse cx={24} cy={9.4} rx={15} ry={3} fill="#BFE3F2" />
            <circle cx={17} cy={5.4} r={2.6} fill="#FFFFFF" opacity={0.9} /><circle cx={25} cy={3.4} r={2} fill="#FFFFFF" opacity={0.85} /><circle cx={31} cy={5.8} r={2.3} fill="#FFFFFF" opacity={0.9} />
          </svg>
        </div>
        {/* wall picture */}
        <div className="absolute right-4 top-16 w-14 rounded-lg bg-[var(--surface)] p-1.5 shadow">
          <svg viewBox="0 0 40 32" className="h-11 w-full rounded bg-[var(--surface-alt)]" aria-hidden="true">
            <circle cx={30} cy={8} r={4} fill="#F5B942" />
            <path d="M 2 30 L 14 16 L 22 24 L 28 18 L 38 30 Z" fill="#8FBF9F" />
            <path d="M 12 10 C 10 6 5 7 5 11 C 5 14 9 16 12 19 C 15 16 19 14 19 11 C 19 7 14 6 12 10 Z" fill="#F2708A" transform="scale(0.7) translate(2 2)" />
          </svg>
        </div>
        {/* furniture */}
        {placed.includes("plant") && <div className="absolute left-[9.5rem] top-[7.2rem] w-10"><FurnitureArt id="plant" /></div>}
        {placed.includes("lamp-star") && <div className="absolute bottom-16 right-3 w-12"><FurnitureArt id="lamp-star" night={night} /></div>}
        {/* flagship pieces have their own dedicated spots: the cat tree
            stands at the left wall (the bed tucks in front of its base),
            the star house sits mid-floor behind the pet */}
        {placed.includes("cat-tree") && <div className="absolute bottom-2 left-1 w-[4.3rem]"><FurnitureArt id="cat-tree" /></div>}
        {placed.includes("bed-cloud") && <div className="absolute bottom-3 left-2 w-32"><FurnitureArt id="bed-cloud" /></div>}
        {placed.includes("toybox") && <div className="absolute bottom-3 right-2 w-20"><FurnitureArt id="toybox" /></div>}
        {placed.includes("cushion") && <div className="absolute bottom-1 right-24 w-24"><FurnitureArt id="cushion" /></div>}
        {placed.includes("star-house") && <div className="absolute bottom-2 left-[32%] w-24"><FurnitureArt id="star-house" night={night} /></div>}
        {placed.includes("bowl-rainbow") && <div className="absolute bottom-2 left-[46%] w-16"><FurnitureArt id="bowl-rainbow" /></div>}
        {placed.includes("bookshelf") && <div className="absolute right-3 top-[8.8rem] w-14"><FurnitureArt id="bookshelf" /></div>}
        {placed.includes("pot-sunflower") && <div className="absolute left-[12.4rem] top-[7.9rem] w-9"><FurnitureArt id="pot-sunflower" /></div>}
        {placed.includes("swing-wood") && <div className="absolute right-[36%] top-0 w-14"><FurnitureArt id="swing-wood" /></div>}
        {placed.includes("rug-round") && <div className="absolute bottom-0.5 left-[7%] w-32"><FurnitureArt id="rug-round" /></div>}
        {placed.includes("lamp-star-mini") && <div className="absolute bottom-[5.8rem] left-3 w-9"><FurnitureArt id="lamp-star-mini" night={night} /></div>}
        {placed.includes("fishtank") && <div className="absolute bottom-[8.4rem] right-2 w-[4.4rem]"><FurnitureArt id="fishtank" /></div>}

        {/* rug under the pet */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 h-14 w-[72%] max-w-80 -translate-x-1/2 rounded-[50%]" aria-hidden="true"
          style={{ background: night ? "rgba(107,91,115,0.65)" : "rgba(246,198,207,0.75)" }}>
          <div className="absolute inset-[7px] rounded-[50%]" style={{ background: night ? "rgba(133,116,140,0.6)" : "rgba(251,220,230,0.85)" }} />
        </div>

        {/* stage-up celebration banner: shown once, on the day the pet
            grows into a new stage — a gold pill naming the new stage
            and the title it earned, over the spinning, star-burst pet */}
        {growUp && growInfo && (
          <div className="fade-up absolute inset-x-0 top-3 z-30 flex justify-center px-8" aria-live="polite">
            <p className="flex items-center gap-1.5 rounded-full bg-[var(--coin)] px-4 py-2 text-center font-display text-sm leading-snug text-[#5b4636] shadow-lg ring-2 ring-white/70">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              长大啦！{pet.name}进入{STAGE_LABEL[growInfo.stage]} · 称号「{growInfo.titleName}」
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            </p>
          </div>
        )}

        {/* speech bubble */}
        <div className="behavior-fade relative z-10 px-4 pt-36 sm:pt-40" style={{ opacity: behaviorFade ? 1 : 0 }}>
          <Bubble text={pet.sleeping ? `（梦话）${bubble}` : bubble} />
          {captureHint && !pet.sleeping && (
            <button
              type="button"
              onClick={() => { setCardLine(bubble); setShowCard(true); }}
              aria-label="这一刻值得抓拍，做成分享卡"
              className="fade-up mx-auto mt-1.5 flex min-h-8 w-fit items-center gap-1 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold text-white transition active:scale-95"
            >
              <Camera className="h-3 w-3" aria-hidden="true" /> 值得抓拍 · 做张卡片
            </button>
          )}
          {toyInvite && !pet.sleeping && (
            <button
              type="button"
              onClick={() => { setToyInvite(false); go("play"); }}
              aria-label={`${pet.name}叼来了玩具，陪它玩一会儿`}
              className="fade-up mx-auto mt-1.5 flex min-h-8 w-fit items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-0.5 text-[11px] font-bold text-white shadow transition active:scale-95"
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" /> 它叼来了玩具 · 陪它玩一会儿
            </button>
          )}
        </div>

        {/* the hamster's running wheel lives in the room with it */}
        {pet.speciesId.startsWith("hamster") && (
          <div className="absolute bottom-3 right-[13%] w-16" aria-hidden="true">
            <HamsterWheel spinning={wheelSpin} />
          </div>
        )}

        {/* special-day cake, waiting on the floor by the pet */}
        {state.pendingCelebration && !pet.sleeping && (
          <button
            type="button"
            onClick={() => celebrateMut.mutate()}
            disabled={celebrateMut.isPending}
            aria-label={`和${pet.name}一起吃庆祝蛋糕`}
            className="absolute bottom-2 left-[15%] z-20 w-16 transition active:scale-95 disabled:opacity-60"
          >
            <svg viewBox="0 0 80 64" className="h-full w-full drop-shadow" aria-hidden="true">
              <ellipse cx={40} cy={57} rx={34} ry={5.5} fill="#EAD9C2" />
              <rect x={12} y={38} width={56} height={17} rx={4} fill="#FFF6EA" stroke="#EBD9C8" strokeWidth="2" />
              <path d="M 12 42 q 7 6 14 0 q 7 6 14 0 q 7 6 14 0 q 7 6 14 0 L 68 38 L 12 38 Z" fill="#F78BA0" />
              <rect x={20} y={24} width={40} height={14} rx={4} fill="#FFF6EA" stroke="#EBD9C8" strokeWidth="2" />
              <path d="M 20 28 q 5 5 10 0 q 5 5 10 0 q 5 5 10 0 q 5 5 10 0 L 60 24 L 20 24 Z" fill="#F5B942" />
              <circle cx={30} cy={31} r={2.6} fill="#F0566B" /><circle cx={42} cy={33} r={2.6} fill="#F0566B" /><circle cx={52} cy={30} r={2.6} fill="#F0566B" />
              <rect x={38.6} y={10} width={2.8} height={11} rx={1.4} fill="#A8D8EA" />
              <path className="twinkle" d="M 40 2 q 2.6 3.4 0 6.4 q -2.6 -3 0 -6.4" fill="#FFB84D" />
            </svg>
            <span className="mt-0.5 block rounded-full bg-[var(--surface)]/95 px-2 py-0.5 text-center text-[10px] font-bold text-[var(--accent-strong)] shadow">一起吃蛋糕</span>
          </button>
        )}

        {/* pet */}
        <div className="behavior-fade relative z-10 mx-auto -mt-1 w-60 max-w-[68%]" ref={petBoxRef} style={{ opacity: behaviorFade ? 1 : 0 }}>
          {/* soft mood halo glowing behind the pet */}
          <div className="pointer-events-none absolute left-1/2 top-[46%] h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-colors duration-1000" aria-hidden="true"
            style={{ backgroundColor: moodTint }} />
          <div
            className={`relative ${greetTier > 0 ? "pet-greet" : anim}`}
            style={greetTier > 0 ? { animationDuration: greetTier === 3 ? "2.6s" : greetTier === 2 ? "2.1s" : "1.5s" } : undefined}
          >
            <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={expr} outfit={pet.outfit} bandaid={pet.bandaid}
              look={pet.sleeping ? { x: 0, y: 0 } : look} pace={pace} />
          </div>
          <ParticleBurst burstKey={burstKey} />
          <ParticleBurst burstKey={starKey} variant="stars" />
          {!pet.sleeping && (
            <>
              <button type="button" aria-label="摸摸头" onClick={() => { dismissPetHint(); petMut.mutate("head"); }}
                className="absolute left-[28%] top-[4%] h-[30%] w-[44%] rounded-full" />
              <button type="button" aria-label="挠挠下巴" onClick={() => { dismissPetHint(); petMut.mutate("chin"); }}
                className="absolute left-[36%] top-[36%] h-[13%] w-[28%] rounded-full" />
              <button type="button" aria-label="摸摸肚子" onClick={() => { dismissPetHint(); petMut.mutate("belly"); }}
                className="absolute left-[24%] top-[56%] h-[30%] w-[52%] rounded-full" />
            </>
          )}
        </div>

        {/* room hotspots: the working spots jump to their action, the
            decorative furniture answers with a bubble line */}
        <Hotspot label="陪它看看窗外" className="left-4 top-4 h-32 w-36" chip={CloudSun} onClick={windowMoment} />
        <Hotspot label="出门散步" className="left-3 top-[9.4rem] h-[5.2rem] w-[2.9rem]" onClick={() => { if (pet.sleeping) { showToast("嘘，它睡得正香，散步等它醒来再去"); } else setShowWalk(true); }} />
        <Hotspot label="打开喂食盘" className="bottom-1 left-[46%] h-10 w-16" chip={UtensilsCrossed} onClick={() => { if (pet.sleeping) { showToast("它睡着啦，等它醒来再喂吧"); } else setShowFeed(true); }} />
        <Hotspot label={speciesKind === "chinchilla" ? "去沙浴" : speciesKind === "goldfish" ? "去换水" : "去洗澡"} className="bottom-0.5 left-[68%] h-9 w-12" chip={Bath} onClick={() => { if (pet.sleeping) { showToast("嘘，它睡得正香"); } else setShowBath(true); }} />
        {placed.includes("bed-cloud") && (
          <Hotspot label={pet.sleeping ? "叫醒它" : "哄它睡觉"} className="bottom-3 left-2 h-12 w-24" chip={pet.sleeping ? Sun : Moon} onClick={() => sleepMut.mutate(!pet.sleeping)} />
        )}
        {placed.includes("toybox") && (
          <Hotspot label="打开玩具箱，一起玩" className="bottom-3 right-2 h-12 w-20" chip={Gamepad2} onClick={() => go("play")} />
        )}
        {placed.includes("fishtank") && (
          <Hotspot label={speciesKind === "goldfish" ? "轻敲鱼缸" : "看看小鱼缸"} className="bottom-[8.4rem] right-2 h-14 w-[4.4rem]" chip={Fish} onClick={() => {
            if (speciesKind === "goldfish") { if (pet.sleeping) { showToast("嘘，它睡得正香"); } else specialMut.mutate("tank"); }
            else setBubble("小鱼在缸里慢慢游，它看了一会儿，心也跟着静下来了。");
          }} />
        )}
        {placed.includes("plant") && <Hotspot label="闻闻小绿植" className="left-[9.5rem] top-[7.2rem] h-10 w-10" onClick={() => roomLine("plant")} />}
        {placed.includes("lamp-star") && <Hotspot label="看看星星夜灯" className="bottom-16 right-3 h-14 w-12" onClick={() => roomLine("lamp")} />}
        {placed.includes("lamp-star-mini") && <Hotspot label="看看小夜灯" className="bottom-[5.8rem] left-3 h-9 w-9" onClick={() => roomLine("lamp")} />}
        {placed.includes("bookshelf") && <Hotspot label="翻翻小书架" className="right-3 top-[8.8rem] h-16 w-14" onClick={() => roomLine("bookshelf")} />}
        {placed.includes("pot-sunflower") && <Hotspot label="和向日葵说说话" className="left-[12.4rem] top-[7.9rem] h-9 w-9" onClick={() => roomLine("sunflower")} />}
        {placed.includes("swing-wood") && <Hotspot label="荡一荡小秋千" className="right-[36%] top-0 h-16 w-14" onClick={() => { roomLine("swing"); flash("happy", "pet-bounce", 1100); }} />}
        {placed.includes("rug-round") && <Hotspot label="在小地毯上打个滚" className="bottom-0.5 left-[7%] h-9 w-32" onClick={() => roomLine("rug")} />}
        {placed.includes("cushion") && <Hotspot label="靠一靠小垫子" className="bottom-1 right-24 h-8 w-24" onClick={() => roomLine("cushion")} />}
        {placed.includes("cat-tree") && <Hotspot label="看看猫爬架" className="bottom-2 left-1 h-24 w-[4.3rem]" onClick={() => roomLine("tree")} />}
        {placed.includes("star-house") && <Hotspot label="看看星空小屋" className="bottom-2 left-[32%] h-16 w-24" onClick={() => roomLine("house")} />}

        {/* visitor: a light hint in the room corner — tapping opens the
            visit event; the gift is never lost if it isn't opened */}
        {state.visitor && (
          <button
            type="button"
            onClick={() => setShowVisitor(true)}
            aria-label={`${state.visitor.name}来串门啦，点开看看`}
            className="absolute bottom-2 left-2 z-20 w-32 text-left"
          >
            <div className="pet-bounce w-24" style={{ animationDuration: "0.9s" }}>
              <VisitorArt id={state.visitor.id} speciesId={state.visitor.speciesId} />
            </div>
            <span className="relative mt-0.5 block text-balance rounded-full bg-[var(--surface)]/95 px-2 py-0.5 text-center text-[11px] font-semibold leading-snug text-[var(--text)] shadow">
              {state.visitor.name} 来串门啦，点我看看
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface)]" aria-hidden="true" />
            </span>
          </button>
        )}
        <div className="h-3" />
      </div>

      {/* one-time petting hint: sits below the room scene, clear of the
          pet's speech bubble, so the first greeting is never covered.
          Same behaviour as before: first visit only, auto-dismisses
          after 7s or on tap, then never nags again. */}
      {!pet.sleeping && petHint && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={dismissPetHint}
            aria-label="知道了，关闭抚摸小提示"
            className="bubble-pop max-w-[16rem] rounded-2xl rounded-tl-sm bg-[var(--accent)] px-3 py-2 text-left text-xs font-semibold leading-snug text-white shadow-lg"
          >
            点一点我，头、下巴、肚子反应都不一样哦
          </button>
        </div>
      )}

      {/* tonight's bedtime story: appears once per night with the night
          greeting; listening is optional and skipping it costs nothing */}
      {state.storyReady && !pet.sleeping && (
        <button
          type="button"
          onClick={() => storyMut.mutate()}
          disabled={storyMut.isPending}
          aria-label={`听${pet.name}讲一个睡前小故事`}
          className="fade-up mt-3 flex w-full min-h-12 items-center justify-center gap-2 rounded-full bg-[#4A4468] px-4 py-3 font-display text-sm text-[#FFE9A8] shadow transition active:scale-95 disabled:opacity-60"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          今晚的小惊喜：听{pet.name}讲一个睡前小故事
          <Moon className="note-float h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      )}

      {/* door basket: gifts from visits that weren't opened wait here,
          across sessions, until collected — nothing is ever missed */}
      {state.basket.length > 0 && (
        <div className="fade-up mt-3 flex items-center gap-3 rounded-3xl bg-[var(--surface)] p-3.5 shadow-sm ring-1 ring-[var(--border)]">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--coin)]/20 text-[var(--coin)] ring-1 ring-[var(--coin)]/50" aria-hidden="true">
            <ShoppingBasket className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base leading-snug text-[var(--text)]">门口的小篮子</p>
            <p className="text-xs leading-relaxed text-[var(--dim)]">
              {state.basket.map((b) => `${b.visitorName}的${b.giftName}`).join("、")} 还在篮子里等你收呢
            </p>
          </div>
          <button
            type="button"
            disabled={collectMut.isPending}
            onClick={() => collectMut.mutate()}
            aria-label="收下篮子里的礼物"
            className="min-h-11 shrink-0 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50"
          >
            收下
          </button>
        </div>
      )}

      {/* 今日照护： the five needs at a glance, what the pet needs most
          right now, and the one-tap way to answer it */}
      <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
            <HeartPulse className="h-5 w-5 text-[var(--sage)]" aria-hidden="true" /> 今日照护
          </p>
          <span className="shrink-0 rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">{statusText}</span>
        </div>
        <div className="mt-3 space-y-2.5">
          <StatBar label="饱食" value={pet.hunger} color="#F59E6C" icon={UtensilsCrossed} />
          <StatBar label="心情" value={pet.mood} color="#F2708A" icon={Heart} />
          <StatBar label="清洁" value={pet.clean} color="#7FB6CC" icon={Droplets} />
          <StatBar label="精力" value={pet.energy} color="#F5B942" icon={Zap} />
          <StatBar label="健康" value={pet.health} color="#8FBF9F" icon={HeartPulse} />
        </div>
        <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-[var(--surface-alt)] px-3 py-2.5">
          <p className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--text)]">{needInfo.line}</p>
          <button
            type="button"
            onClick={needInfo.act}
            className="min-h-10 shrink-0 rounded-full bg-[var(--accent)] px-3.5 py-2 font-display text-sm text-white shadow-sm transition active:scale-95"
          >
            {needInfo.btn}
          </button>
        </div>
      </div>

      {/* 宠物心声： today's little wish — fulfilled by simply doing the
          everyday thing it asks for; the reward and the album keepsake
          land on their own */}
      {state.wish && (
        <div className="fade-up mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--accent)]/40">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
              <Heart className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" /> 宠物心声 · 今日心愿
            </p>
            {state.wish.done
              ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--sage)]/25 px-2 py-0.5 text-[11px] font-bold text-[var(--text)] ring-1 ring-[var(--sage)]/60"><Check className="h-3 w-3" aria-hidden="true" /> 已实现</span>
              : <span className="shrink-0 rounded-full bg-[var(--accent)]/12 px-2 py-0.5 text-[11px] font-bold text-[var(--accent-strong)] ring-1 ring-[var(--accent)]/40">奖励 亲密度 +4 · 10 币</span>}
          </div>
          <p className="font-display mt-2 text-base leading-relaxed text-[var(--text)]">「{state.wish.label}」</p>
          {state.wish.done ? (
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
              心愿实现啦，已经记进纪念册的「实现心愿」里。明天，它还会有新的小心愿悄悄告诉你。
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={wishAct}
                aria-label={`帮${pet.name}实现今天的心愿`}
                className="mt-2.5 min-h-11 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-sm text-white shadow transition active:scale-95"
              >
                {wishBtnLabel}
              </button>
              {state.wish.kind === "brush" && (
                <p className="mt-1.5 text-center text-xs text-[var(--dim)]">梳毛在下面的「美容护理」里哦</p>
              )}
              {state.wish.kind === "food" && (
                <p className="mt-1.5 text-center text-xs text-[var(--dim)]">它想吃的那一样，就在喂食盘里——没有的话，先去商店买一份吧</p>
              )}
            </>
          )}
        </div>
      )}
      <p className="mt-2 text-center text-xs text-[var(--dim)]">小提示：直接点{pet.name}的头、下巴、肚子，反应都不一样；房间里的家具也可以点一点哦</p>

      {/* a small cold: two gentle care steps, then all better */}
      {pet.sick && (
        <div className="fade-up mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--sky)]/60" role="status">
          <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
            <Pill className="h-5 w-5 shrink-0 text-[var(--sky)]" aria-hidden="true" />
            {pet.name}有一点小感冒
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
            它打了几个小喷嚏，鼻子痒痒的。不用担心——喂点温水，再吃一颗小药丸，很快就会好起来。
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              disabled={careSickMut.isPending || pet.sick.watered}
              onClick={() => careSickMut.mutate("water")}
              className={`min-h-11 flex-1 rounded-full py-2 font-display text-sm shadow-sm transition active:scale-95 disabled:opacity-60 ${pet.sick.watered ? "bg-[var(--sage)] text-white" : "bg-[var(--accent)] text-white"}`}
            >
              {pet.sick.watered ? "温水喝过啦 ✓" : "喂一杯温水"}
            </button>
            <button
              type="button"
              disabled={careSickMut.isPending || pet.sick.pilled || !pet.sick.watered}
              onClick={() => careSickMut.mutate("pill")}
              className="min-h-11 flex-1 rounded-full bg-[var(--surface-alt)] py-2 font-display text-sm text-[var(--text)] ring-1 ring-[var(--border)] transition active:scale-95 disabled:opacity-50"
            >
              喂一颗小药丸
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--dim)]">
            {pet.sick.watered ? "温水下肚啦，接下来喂药丸吧——配着温水，一点都不苦。" : "先喝温水润润喉咙，药丸要排在温水后面哦。"}
          </p>
        </div>
      )}

      {/* special day banner: the room is dressed up; the cake is in the
          room scene, and this card says why */}
      {state.pendingCelebration && (
        <div className="fade-up mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--coin)]/60" role="status">
          <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
            <Cake className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            {state.pendingCelebration.kind === "birthday"
              ? `今天是${pet.name}的生日！`
              : `今天是${pet.name}的领养纪念日！`}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
            小窝挂上了彩带，蛋糕就摆在它身边，衣柜里还多了一顶只在特别的日子才出现的「派对小皇冠」。点一点蛋糕，一起庆祝吧！
          </p>
          <button
            type="button"
            disabled={celebrateMut.isPending}
            onClick={() => celebrateMut.mutate()}
            className="mt-2.5 min-h-11 w-full rounded-full bg-[var(--accent)] py-2.5 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50"
          >
            一起吃蛋糕
          </button>
        </div>
      )}

      {/* 每日任务： today's progress and claimable rewards, right here —
          no trip to the tasks tab needed */}
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
            <ClipboardList className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" /> 每日任务
          </p>
          <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">完成 {tasksDone} / {catalog.tasks.length}</span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]">
          <div className="h-full rounded-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${catalog.tasks.length ? (tasksDone / catalog.tasks.length) * 100 : 0}%` }} />
        </div>
        <div className="mt-2.5 space-y-1.5">
          {catalog.tasks.map((t) => {
            const progress = Math.min(t.target, state.daily.progress[t.id] ?? 0);
            const done = progress >= t.target;
            const claimed = state.daily.claimed.includes(t.id);
            return (
              <div key={t.id} className="flex items-center gap-2 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]">
                <p className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">{t.name}</p>
                <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">{progress}/{t.target} · {t.reward} 币</span>
                {claimed ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[var(--sage)]/25 px-2 py-1 text-[11px] font-bold text-[var(--text)] ring-1 ring-[var(--sage)]/60">
                    <Check className="h-3 w-3" aria-hidden="true" /> 已领取
                  </span>
                ) : done ? (
                  <button
                    type="button"
                    disabled={claimMut.isPending}
                    onClick={() => claimMut.mutate(t.id)}
                    aria-label={`领取任务「${t.name}」的奖励 ${t.reward} 骨头币`}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                  >
                    <Gift className="h-3 w-3" aria-hidden="true" /> 领取
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => go("tasks")}
          className="mt-2 min-h-9 w-full py-1 text-xs font-semibold text-[var(--dim)] transition active:scale-95"
        >
          去任务页看看本周小目标 →
        </button>
      </div>

      {/* 新鲜事： what's new around the little home — a visitor, the
          next special day, growing up, and the collection so far */}
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
          <Sparkles className="h-5 w-5 text-[var(--coin)]" aria-hidden="true" /> 新鲜事
        </p>
        <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[var(--text)]">
          <li className="flex items-start gap-2">
            <Footprints className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage)]" aria-hidden="true" />
            <span>
              {state.visitor
                ? `${state.visitor.name}正在小窝里串门呢，点一点房间角落的它，打个招呼吧。`
                : state.basket.length > 0
                  ? "有朋友来过啦，礼物在门口的小篮子里等你收。"
                  : "今天还没有朋友来串门——门开着，风也温柔，说不定下午就来了。"}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Cake className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>
              {state.pendingCelebration
                ? `今天就是${pet.name}的${specialDay.label}！蛋糕已经摆好啦，点一点它，一起庆祝吧。`
                : specialDay.days === 0
                  ? `今天是${pet.name}的${specialDay.label}，小窝正在悄悄准备庆祝。`
                  : `离${pet.name}的${specialDay.label}还有 ${specialDay.days} 天，到时候小窝会挂上彩带庆祝。`}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-[var(--peach)]" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              {pet.stage === "adult"
                ? `${pet.name}已经是稳重的大孩子啦，成长之路走满了。`
                : `${pet.name}现在是${STAGE_LABEL[pet.stage]}，离${STAGE_LABEL[pet.stage === "baby" ? "juvenile" : "adult"]}还差约 ${stageDaysLeft} 天。`}
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                <span className="block h-full rounded-full bg-[var(--peach)] transition-all duration-500" style={{ width: `${Math.round(pet.stageProgress * 100)}%` }} />
              </span>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Search className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sky)]" aria-hidden="true" />
            <span>小发现图鉴已经收集 {state.finds.length} / {totalFindKinds} 件——都是{pet.name}一点一点带回来的宝贝。</span>
          </li>
          {state.achievements.some((a) => a.done) && (
            <li className="flex items-start gap-2">
              <Medal className="mt-0.5 h-4 w-4 shrink-0 text-[var(--coin)]" aria-hidden="true" />
              <span>成就墙上已经点亮 {state.achievements.filter((a) => a.done).length} / {state.achievements.length} 枚小勋章，去宠物页看看成就墙吧。</span>
            </li>
          )}
        </ul>
      </div>

      {/* 日记： the newest page of the pet's diary, with the way into
          the album */}
      {latestDiary && (
        <button
          type="button"
          onClick={() => go("profile")}
          aria-label={`查看${pet.name}的纪念册和日记`}
          className="fade-up mt-3 block w-full rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--border)] transition active:scale-[0.99]"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="font-display flex items-center gap-2 text-base text-[var(--text)]">
              <BookOpen className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" /> {pet.name}的日记
            </span>
            <span className="shrink-0 text-xs text-[var(--dim)]">去纪念册 →</span>
          </span>
          <span className="font-display mt-2 block text-base leading-relaxed text-[var(--text)]">「{latestDiary.text}」</span>
          <span className="mt-1 block text-xs text-[var(--dim)]">日记是它悄悄写的，它说可以给你看。</span>
        </button>
      )}

      {/* winter hibernation nap: the land turtle was found in a deep
          cosy sleep after a long winter absence — fully rested, and
          waking it gently is the way back to sunbathing */}
      {state.pendingHibernation && (
        <div className="fade-up mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]" role="status">
          <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
            <MoonStar className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" />
            {pet.name}冬眠小憩中
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">
            冬天是陆龟犯懒的季节。你不在的这 {state.pendingHibernation.hours} 个小时里，它把自己团进小窝深处，睡了一个长长的冬眠觉——这是它过冬的本事，不是生病哦。睡醒时精力满满，眼睛都亮了。
          </p>
          <button type="button" disabled={hibernationMut.isPending}
            onClick={() => hibernationMut.mutate()}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50">
            <Sun className="h-4 w-4" aria-hidden="true" /> 轻轻叫醒它，一起晒太阳
          </button>
        </div>
      )}

      {/* species-unique corner: every new companion has its own way
          of being cared for — swimming, sunbathing, tank care, the
          ferret's lost-and-found nest */}
      {(() => {
        const kind = pet.speciesId.split("-")[0] ?? "";
        const specials: { label: string; desc: string; icon: LucideIcon; onClick: () => void }[] = [];
        if (kind === "duck") specials.push({ label: "去游泳", desc: "在小水盆里扑腾玩水，心情涨得特别多", icon: Waves, onClick: () => specialMut.mutate("swim") });
        if (kind === "turtle") specials.push({ label: "晒太阳", desc: "趴窗台晒背，回健康和心情", icon: Sun, onClick: () => specialMut.mutate("sunbathe") });
        if (kind === "goldfish") {
          specials.push({ label: "轻敲鱼缸", desc: "敲一敲，它就游过来碰你的指尖", icon: Fish, onClick: () => specialMut.mutate("tank") });
          specials.push({ label: "换水", desc: "换一缸清水，清洁直接拉满", icon: Droplets, onClick: () => specialMut.mutate("waterchange") });
        }
        if (kind === "chinchilla") specials.push({ label: "火山灰沙浴", desc: "龙猫不能沾水，沙浴才是正解", icon: Sparkles, onClick: () => specialMut.mutate("sandbath") });
        if (specials.length === 0 && kind !== "ferret") return null;
        return (
          <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
            <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
              <Sparkles className="h-5 w-5 text-[var(--peach)]" aria-hidden="true" />
              {pet.name}的专属时光
            </p>
            {kind === "goldfish" && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                红豆住在鱼缸里，它的装扮是鱼缸造景——去商店买沉木、水草、小城堡，摆进小窝就能给它布置新家。停留在主页看着它慢慢游，心情也会跟着静下来。
                {state.placedDecor.filter((d) => d.startsWith("tank-")).length > 0
                  ? ` 当前造景：${state.placedDecor.filter((d) => d.startsWith("tank-")).map((d) => catalog.decor.find((x) => x.id === d)?.name ?? "").filter(Boolean).join("、")}。`
                  : " 现在缸里还空空的。"}
              </p>
            )}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {specials.map((s) => (
                <button key={s.label} type="button" disabled={specialMut.isPending || pet.sleeping}
                  onClick={s.onClick}
                  className="flex min-h-[4rem] flex-col items-start justify-center gap-1 rounded-2xl bg-[var(--bg)] px-3 py-2.5 text-left ring-1 ring-[var(--border)] transition active:scale-95 disabled:opacity-50">
                  <span className="flex items-center gap-1.5 font-display text-sm text-[var(--text)]"><s.icon className="h-4 w-4 text-[var(--peach)]" aria-hidden="true" />{s.label}</span>
                  <span className="text-[11px] leading-snug text-[var(--dim)]">{s.desc}</span>
                </button>
              ))}
            </div>
            {kind === "ferret" && (
              <div className="mt-1">
                <p className="text-sm leading-relaxed text-[var(--text)]">
                  {state.ferretStash.length > 0
                    ? `秘密小窝里藏着 ${state.ferretStash.length} 件小东西：${state.ferretStash.map((s) => s.name).join("、")}。`
                    : "秘密小窝现在是空的——它还没来得及藏新宝贝，你不在家的时候它最忙啦。"}
                </p>
                <button type="button" disabled={stashMut.isPending || state.ferretStash.length === 0}
                  onClick={() => stashMut.mutate()}
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50">
                  <Search className="h-4 w-4" aria-hidden="true" /> 打开秘密小窝 · 失物招领
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {/* one-time warm hint after the first successful use of each care
          action: shows once, closes on tap, never blocks the flow */}
      {careHint && (
        <div className="fade-up mt-3 flex items-start gap-2 rounded-3xl bg-[var(--surface-alt)] px-4 py-3 ring-1 ring-[var(--border)]" role="status">
          <Heart className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <p className="flex-1 text-sm leading-relaxed text-[var(--text)]">{HINT_TEXT[careHint]}</p>
          <button type="button" onClick={dismissCareHint} aria-label="关闭这条小提示"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* feed tray */}
      {showFeed && (
        <div className="fade-up mt-3 rounded-3xl bg-[var(--surface)] p-3 shadow-sm ring-1 ring-[var(--border)]">
          <p className="font-display text-base text-[var(--text)]">今天吃什么？</p>
          {feedMut.isPending && <p className="mt-0.5 animate-pulse text-xs text-[var(--peach)]">它闻到香味啦……</p>}
          {foodsInBag.length === 0 ? (
            <div className="py-3 text-center">
              <p className="text-sm text-[var(--dim)]">背包空空的，{pet.name}的眼神都暗了。</p>
              <PrimaryButton className="mt-2" onClick={() => go("shop")}>去商店买点吃的</PrimaryButton>
            </div>
          ) : (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {foodsInBag.map((f) => {
                const FoodIcon = FOOD_ICONS[f.id] ?? UtensilsCrossed;
                const isFav = f.id === petFavFoodId;
                return (
                <button key={f.id} type="button" disabled={feedMut.isPending}
                  onClick={() => feedMut.mutate(f.id)}
                  className="flex w-20 shrink-0 flex-col items-center rounded-2xl bg-[var(--bg)] px-2 py-2.5 ring-1 ring-[var(--border)] transition active:scale-95 disabled:opacity-60">
                  <FoodIcon className="h-7 w-7 text-[var(--peach)]" aria-hidden="true" />
                  <span className="mt-1 text-xs font-semibold text-[var(--text)]">{f.name}</span>
                  <span className="text-[11px] text-[var(--dim)]">剩 {state.inventory[f.id] ?? 0}</span>
                  {isFav
                    ? <span className="mt-0.5 rounded-full bg-[var(--coin)]/25 px-1.5 text-[10px] font-bold text-[var(--text)] ring-1 ring-[var(--coin)]/60">它的专属最爱</span>
                    : f.prefKind && <span className="mt-0.5 rounded-full bg-[var(--surface-alt)] px-1.5 text-[10px] text-[var(--peach)]">{f.prefKind === "cat" ? "猫咪最爱" : f.prefKind === "dog" ? "狗狗最爱" : f.prefKind === "rabbit" ? "兔兔最爱" : "它的最爱"}</span>}
                </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 功能宫格： every core feature one tap away, with live badges —
          the feed icon wiggles when the pet is hungry, the tasks cell
          wears a red dot while a reward waits, the vet cell dots when
          the pet has a cold */}
      <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="功能宫格">
        {[
          { label: "喂食", icon: UtensilsCrossed, tint: "#FDEBD7", color: "#DE7E2C", wiggle: pet.hunger < 35 && !pet.sleeping, onClick: () => { if (pet.sleeping) { showToast("它睡着啦，等它醒来再喂吧"); } else setShowFeed((v) => !v); } },
          { label: speciesKind === "chinchilla" ? "沙浴" : speciesKind === "goldfish" ? "换水" : "洗澡", icon: Bath, tint: "#E0F0F7", color: "#4A90B5", onClick: () => { if (pet.sleeping) { showToast("嘘，它睡得正香"); } else setShowBath(true); } },
          { label: "抚摸", icon: Hand, tint: "#FDE3EA", color: "#E0526E", onClick: () => { if (pet.sleeping) { showToast("嘘——轻轻看着它就好"); } else { setBubble("点一点我的头、下巴和肚子试试，每个地方反应都不一样哦。"); } } },
          { label: "一起玩", icon: Gamepad2, tint: "#FDE3EA", color: "#E0526E", onClick: () => go("play") },
          { label: "散步", icon: Footprints, tint: "#E4F2E4", color: "#4E8A5A", onClick: () => { if (pet.sleeping) { showToast("嘘，它睡得正香，散步等它醒来再去"); } else setShowWalk(true); } },
          { label: "美容", icon: Brush, tint: "#FDE3EA", color: "#E0526E", onClick: () => { if (pet.sleeping) { showToast("嘘，它睡得正香，美容等它醒来再做"); } else setShowGroom(true); } },
          { label: "医院", icon: Stethoscope, tint: "#E0F0F7", color: "#4A90B5", dot: Boolean(pet.sick), onClick: () => setShowVet(true) },
          pet.sleeping
            ? { label: "叫醒它", icon: Sun, tint: "#FFF0CE", color: "#C98F1B", onClick: () => sleepMut.mutate(false) }
            : { label: "哄睡", icon: Moon, tint: "#E4E0F7", color: "#6C5CA8", onClick: () => sleepMut.mutate(true) },
          { label: "商店", icon: ShoppingBag, tint: "#FFF0CE", color: "#C98F1B", onClick: () => go("shop") },
          { label: "任务", icon: ClipboardList, tint: "#FDEBD7", color: "#DE7E2C", dot: claimable > 0, badge: claimable > 0 ? `${claimable}` : undefined, onClick: () => go("tasks") },
          { label: "相册", icon: Images, tint: "#E4E0F7", color: "#6C5CA8", onClick: () => go("profile") },
          { label: "拍照", icon: Camera, tint: "#FDE3EA", color: "#E0526E", onClick: () => setShowPhoto(true) },
        ].map((a) => (
          <button key={a.label} type="button" onClick={a.onClick}
            aria-label={a.label === "任务" && claimable > 0 ? `任务，有 ${claimable} 份奖励可以领取` : a.label}
            className="relative flex min-h-[4.1rem] flex-col items-center justify-center gap-1.5 rounded-3xl bg-[var(--surface)] py-2.5 shadow-sm ring-1 ring-[var(--border)] transition active:scale-95">
            <span className={`relative flex h-9 w-9 items-center justify-center rounded-full ${"wiggle" in a && a.wiggle ? "wiggle" : ""}`} style={{ background: a.tint }}>
              <a.icon className="h-5 w-5" style={{ color: a.color }} aria-hidden="true" />
              {"dot" in a && a.dot && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--accent)] px-0.5 text-[9px] font-bold text-white ring-2 ring-[var(--surface)]" aria-hidden="true">
                  {"badge" in a ? a.badge ?? "" : ""}
                </span>
              )}
            </span>
            <span className="font-display text-[13px] leading-none text-[var(--text)]">{a.label}</span>
          </button>
        ))}
      </div>

      {/* this week's gentle goal, in miniature: a line of storyline and
          a quiet progress count — no countdown, no pressure. When the
          goal is the window one, the card itself is how you spend a
          window moment together. */}
      {state.weekly && weeklyDef && (
        <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--coin)]/50">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display flex min-w-0 items-center gap-2 text-base text-[var(--text)]">
              <Flag className="h-5 w-5 shrink-0 text-[var(--coin)]" aria-hidden="true" />
              <span className="min-w-0">本周小目标 · {weeklyDef.name}</span>
            </p>
            <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
              {state.weekly.done ? "已完成" : `${state.weekly.progress} / ${weeklyDef.target}`}
            </span>
          </div>
          {state.weekly.done ? (
            <p className="mt-1.5 inline-flex items-start gap-1.5 text-sm leading-relaxed text-[var(--accent-strong)]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              完成啦！回忆物品「{weeklyDef.memoryName}」已经收进小发现图鉴的「每周回忆」里啦。
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">
                {weeklyDef.desc.replaceAll("{name}", pet.name)}
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                <div className="h-full rounded-full bg-[var(--coin)] transition-all duration-500" style={{ width: `${Math.min(100, (state.weekly.progress / weeklyDef.target) * 100)}%` }} />
              </div>
              {state.weekly.goalId === "w-window" && !pet.sleeping && (
                <button
                  type="button"
                  disabled={noteWindowMut.isPending}
                  onClick={() => {
                    noteWindowMut.mutate();
                    setBehavior("look");
                    glance(0.8, -0.3);
                    const lines = IDLE_BUBBLES.look;
                    setBubble(lines[Math.floor(Math.random() * lines.length)] as string);
                  }}
                  aria-label={`陪${pet.name}看一会儿窗外`}
                  className="mt-2.5 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50"
                >
                  <CloudSun className="h-4 w-4" aria-hidden="true" /> 陪它看一会儿窗外
                </button>
              )}
              <p className="mt-2 text-xs text-[var(--dim)]">慢慢来就好，完不成也没关系——下周一，会有新的小目标悄悄来。</p>
            </>
          )}
        </div>
      )}

      {/* favourite recipes: vague clues only — the pairing is the player's
          to discover; a matched pair replays its scene any time */}
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
        <p className="font-display flex items-center gap-2 text-base text-[var(--text)]">
          <Sparkles className="h-5 w-5 text-[var(--coin)]" aria-hidden="true" /> 试试搭配 · 它的小喜好
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          它好像有些自己的小讲究。顺着这些小线索试试看，凑对了会有特别的小互动哦。
        </p>
        <div className="mt-2.5 space-y-2">
          {catalog.recipes.map((r) => {
            const got = state.finds.some((f) => f.id === r.findId);
            return (
              <div key={r.id} className="flex items-center gap-2.5 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]">
                <p className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--text)]">
                  {r.hint.replaceAll("{name}", pet.name)}
                </p>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <button
                    type="button"
                    disabled={recipeMut.isPending}
                    onClick={() => recipeMut.mutate(r.id)}
                    aria-label={`试试这个搭配：${r.hint.replaceAll("{name}", pet.name)}`}
                    className="min-h-9 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-sm text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                  >
                    试试看
                  </button>
                  {got && (
                    <span className="rounded-full bg-[var(--coin)]/20 px-1.5 py-0.5 text-[10px] font-bold text-[var(--text)] ring-1 ring-[var(--coin)]/60">
                      限定纪念品已收藏
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-2xl bg-[var(--text)] px-4 py-3 text-center text-sm text-[var(--bg)] shadow-lg fade-up" role="status">
          {toast}
        </div>
      )}

      {showBath && (
        <BathModal pet={pet} finishing={bathMut.isPending} onClose={() => setShowBath(false)} onFinish={(n) => bathMut.mutate(n)} />
      )}

      {showWalk && (
        <WalkModal state={state} onState={onState} onClose={() => setShowWalk(false)} />
      )}

      {showGroom && (
        <GroomModal state={state} onState={onState} onClose={() => setShowGroom(false)} showToast={showToast} />
      )}

      {showVet && (
        <VetModal state={state} catalog={catalog} onState={onState} onClose={() => setShowVet(false)} showToast={showToast} />
      )}

      {showCard && (
        <ShareCardModal state={state} catalog={catalog} initialLine={cardLine} onClose={() => setShowCard(false)} />
      )}

      {showPhoto && (
        <PhotoModal state={state} catalog={catalog} onState={onState} onClose={() => setShowPhoto(false)} />
      )}

      {/* visitor event: the friend's line, the gift they brought, and a
          no-pressure choice — accept now, or leave it in the door basket */}
      {showVisitor && state.visitor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="dialog" aria-label={`${state.visitor.name}来串门`}>
          <div className="fade-up w-full max-w-md rounded-t-3xl bg-[var(--surface)] p-5 pb-6 shadow-xl sm:rounded-3xl">
            <div className="mx-auto w-32">
              <VisitorArt id={state.visitor.id} speciesId={state.visitor.speciesId} />
            </div>
            <h2 className="font-display mt-1 text-center text-xl text-[var(--text)]">{state.visitor.name} 来串门啦</h2>
            <p className="mt-2 rounded-2xl bg-[var(--surface-alt)] px-3 py-2.5 text-sm leading-relaxed text-[var(--text)] ring-1 ring-[var(--border)]">
              「{state.visitor.line}」
            </p>
            <p className="mt-3 text-center text-sm text-[var(--text)]">
              它给{pet.name}带来了一份礼物：<b>{state.visitor.giftName}</b>
            </p>
            <p className="mt-1 text-center text-xs text-[var(--dim)]">
              这是{state.visitor.name}第 {state.visitor.visits + 1} 次来串门
              {state.visitor.visits === 2 ? " · 老朋友这次还藏了一份特别的纪念品哦" : ""}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={deferMut.isPending || greetMut.isPending}
                onClick={() => deferMut.mutate()}
                className="min-h-12 rounded-full bg-[var(--surface-alt)] px-3 py-2.5 font-display text-sm text-[var(--text)] ring-1 ring-[var(--border)] transition active:scale-95 disabled:opacity-50"
              >
                先放门口篮子
              </button>
              <button
                type="button"
                disabled={deferMut.isPending || greetMut.isPending}
                onClick={() => greetMut.mutate()}
                className="min-h-12 rounded-full bg-[var(--accent)] px-3 py-2.5 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-50"
              >
                收下礼物
              </button>
            </div>
            <p className="mt-2.5 text-center text-xs text-[var(--dim)]">不收下也不会消失，礼物会乖乖待在门口的小篮子里。</p>
          </div>
        </div>
      )}

      {/* offline report */}
      {state.offlineReport && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="dialog" aria-label="你不在的时候">
          <div className="fade-up w-full max-w-md rounded-t-3xl bg-[var(--surface)] p-5 pb-6 shadow-xl sm:rounded-3xl">
            <h2 className="font-display text-xl text-[var(--text)]">你不在的这段时间</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">离开了约 {state.offlineReport.minutes >= 60 ? `${Math.floor(state.offlineReport.minutes / 60)} 小时 ${state.offlineReport.minutes % 60} 分钟` : `${state.offlineReport.minutes} 分钟`}，{pet.name}是这样过的：</p>
            <div className="mx-auto w-36"><PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} bandaid={pet.bandaid} /></div>
            <ul className="space-y-2 text-sm leading-relaxed text-[var(--text)]">
              {state.offlineReport.stories.map((s, i) => (
                <li key={s} className={i === 0
                  ? "font-display rounded-2xl bg-[var(--surface-alt)] px-3 py-2.5 text-base ring-1 ring-[var(--border)]"
                  : "rounded-2xl bg-[var(--bg)] px-3 py-2"}>
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-center text-xs text-[var(--dim)]">它一直好好的——吃得不多不少，睡得不多不少。就算有点饿、有点想你，健康也不会马上掉，别担心。</p>
            <p className="mt-3 text-center text-sm font-semibold text-[var(--accent-strong)]">{state.offlineReport.summary}</p>
            <PrimaryButton className="mt-4 w-full" onClick={() => {
              const mins = reportMinutesRef.current;
              dismissMut.mutate();
              // The welcome run: the longer you were away, the bigger
              // the hello — a bounce-in for an hour, a full door-side
              // sprint for half a day, stars for anything longer.
              if (mins >= 45 && !pet.sleeping) {
                const tier = mins >= 720 ? 3 : mins >= 240 ? 2 : 1;
                setGreetTier(tier);
                flash("surprised", "", 1300);
                const voice = catalog.species.find((s) => s.id === pet.speciesId)?.voice;
                const missLine = voice && voice.miss.length > 0
                  ? voice.miss[Math.floor(Math.random() * voice.miss.length)] as string
                  : null;
                setBubble(missLine ?? (tier === 3
                  ? "你回来啦！！我等了好久好久——先抱一下，再说别的！"
                  : tier === 2
                    ? "你回来啦！我一听见动静就从窝里冲出来啦，尾巴都摇累了！"
                    : "你回来啦！快看，我一直乖乖地等你呢。"));
                burst();
                if (tier >= 2) setTimeout(() => burst(), 550);
                if (tier === 3) setStarKey((k) => k + 1);
                setTimeout(() => setGreetTier(0), tier === 3 ? 2700 : tier === 2 ? 2200 : 1600);
              }
            }}>我回来啦</PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
