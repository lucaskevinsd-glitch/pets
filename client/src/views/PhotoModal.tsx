import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera, Check, Download, Heart, Sparkles, Star, Sun, X } from "lucide-react";
import { api } from "../api";
import { formatDate, type Catalog, type GameState, type Pet } from "../lib";
import { PetSvg, type PetExpression } from "../PetSvg";

// ---------- Photo booth （拍照模式） ----------
//
// A little photo studio for the pet: three frames, three poses. The
// snapshot is drawn with the browser's own Canvas and saved through
// the same share/download channel as the share card (mobile share
// sheet first, anchor download as fallback), and the keepsake itself —
// frame, pose and the line under the photo — is recorded into the
// album's 相册 section by the savePhoto action, so the album can
// re-render the moment any time. Purely a keepsake: nothing is
// uploaded, posted or compared anywhere.

export type PhotoFrame = "peach" | "star" | "garden";
export type PhotoPose = "happy" | "love" | "surprised";

export const PHOTO_FRAMES: { id: PhotoFrame; name: string; desc: string }[] = [
  { id: "peach", name: "粉桃相框", desc: "暖暖的蜜桃色，配小爪印" },
  { id: "star", name: "星空相框", desc: "深蓝夜空，星星眨眼睛" },
  { id: "garden", name: "田园相框", desc: "青草地和小雏菊" },
];

export const PHOTO_POSES: { id: PhotoPose; name: string; expr: PetExpression }[] = [
  { id: "happy", name: "开心大笑", expr: "happy" },
  { id: "love", name: "比心卖萌", expr: "love" },
  { id: "surprised", name: "惊喜一跳", expr: "surprised" },
];

/** Frame palettes shared by the on-screen preview and the canvas. */
export const FRAME_STYLE: Record<PhotoFrame, {
  outer: string; inner: string; ring: string; ink: string; sub: string; accent: string;
}> = {
  peach: { outer: "linear-gradient(160deg,#FFE9D2,#FFD3C2)", inner: "#FFFDF8", ring: "#F3C9A8", ink: "#5B4636", sub: "#A08B76", accent: "#E0526E" },
  star: { outer: "linear-gradient(160deg,#3B3663,#5A5480)", inner: "#FDFBFF", ring: "#8E86B8", ink: "#3E3A5E", sub: "#8E86B8", accent: "#7A6FD0" },
  garden: { outer: "linear-gradient(160deg,#DDEEDD,#BCDDBD)", inner: "#FDFFF8", ring: "#9CC49C", ink: "#40543C", sub: "#7E9A7C", accent: "#4E8A5A" },
};

const DISPLAY_FONT = '"ZCOOL KuaiLe","PingFang SC","Microsoft YaHei",sans-serif';
const BODY_FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

function roundRectPath(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawPaw(c: CanvasRenderingContext2D, cx: number, cy: number, size: number, rotateDeg: number, color: string, alpha: number) {
  c.save();
  c.translate(cx, cy);
  c.rotate((rotateDeg * Math.PI) / 180);
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(0, size * 0.18, size * 0.52, size * 0.4, 0, 0, Math.PI * 2);
  c.fill();
  const toes: [number, number][] = [[-0.62, -0.34], [-0.22, -0.52], [0.22, -0.52], [0.62, -0.34]];
  for (const [tx, ty] of toes) {
    c.beginPath();
    c.ellipse(tx * size, ty * size, size * 0.17, size * 0.24, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  c.globalAlpha = 1;
}

function drawStar(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha: number) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath();
  c.fill();
  c.restore();
  c.globalAlpha = 1;
}

export function PhotoModal({
  state, catalog, onState, onClose,
}: {
  state: GameState;
  catalog: Catalog;
  onState: (s: GameState) => void;
  onClose: () => void;
}) {
  const pet = state.pet as Pet;
  const [frame, setFrame] = useState<PhotoFrame>("peach");
  const [pose, setPose] = useState<PhotoPose>("happy");
  const [lineIdx, setLineIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const petArtRef = useRef<HTMLDivElement>(null);
  const recordedRef = useRef("");

  const lines = catalog.cardLines.map((l) => l.replaceAll("{name}", pet.name));
  const line = lines[lineIdx % Math.max(1, lines.length)] ?? `${pet.name}今天也超可爱。`;
  const poseDef = PHOTO_POSES.find((p) => p.id === pose) as (typeof PHOTO_POSES)[number];
  const fs = FRAME_STYLE[frame];

  const recordMut = useMutation({
    mutationFn: async (args: { frame: PhotoFrame; pose: PhotoPose; line: string }) => api.savePhoto(args),
    onSuccess: (r) => onState(r.state),
  });

  const saveImage = async () => {
    if (saving) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      const svgEl = petArtRef.current?.querySelector("svg");
      if (!svgEl) throw new Error("no pet art");
      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "480");
      clone.setAttribute("height", "480");
      const svgText = new XMLSerializer().serializeToString(clone);
      const svgUrl = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml;charset=utf-8" }));
      const img = new Image();
      try {
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("pet art failed to load"));
          img.src = svgUrl;
        });
      } finally {
        URL.revokeObjectURL(svgUrl);
      }

      const W = 720;
      const H = 960;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const c = canvas.getContext("2d");
      if (!c) throw new Error("no 2d context");

      // Frame background.
      const bg = c.createLinearGradient(0, 0, W * 0.3, H);
      if (frame === "peach") { bg.addColorStop(0, "#FFE9D2"); bg.addColorStop(1, "#FFD3C2"); }
      else if (frame === "star") { bg.addColorStop(0, "#3B3663"); bg.addColorStop(1, "#5A5480"); }
      else { bg.addColorStop(0, "#DDEEDD"); bg.addColorStop(1, "#BCDDBD"); }
      roundRectPath(c, 0, 0, W, H, 48);
      c.fillStyle = bg;
      c.fill();
      roundRectPath(c, 26, 26, W - 52, H - 52, 38);
      c.fillStyle = fs.inner;
      c.fill();
      c.strokeStyle = fs.ring;
      c.lineWidth = 3;
      c.stroke();

      // Frame ornaments.
      if (frame === "peach") {
        drawPaw(c, 84, 84, 44, -18, "#F59E6C", 0.35);
        drawPaw(c, W - 84, 84, 44, 18, "#F2708A", 0.28);
        drawPaw(c, 84, H - 92, 44, 24, "#F2708A", 0.22);
        drawPaw(c, W - 84, H - 92, 44, -24, "#F59E6C", 0.3);
      } else if (frame === "star") {
        const stars: [number, number, number][] = [[70, 70, 13], [650, 64, 10], [96, 880, 10], [628, 872, 13], [360, 52, 8], [52, 470, 8], [668, 470, 8]];
        for (const [x, y, r] of stars) drawStar(c, x, y, r, "#FFE9A8", 0.85);
      } else {
        c.fillStyle = "rgba(78,138,90,0.5)";
        for (const [x, y] of [[70, 76], [650, 76], [70, 884], [650, 884]] as [number, number][]) {
          c.beginPath();
          c.ellipse(x, y, 20, 10, x < 360 ? -0.6 : 0.6, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = "#F7A8B8";
        for (const [x, y] of [[110, 60], [610, 60], [110, 900], [610, 900]] as [number, number][]) {
          for (let i = 0; i < 5; i++) {
            const a = (Math.PI * 2 * i) / 5;
            c.beginPath();
            c.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 6, 0, 0, Math.PI * 2);
            c.fill();
          }
          c.fillStyle = "#F5B942";
          c.beginPath();
          c.arc(x, y, 4.5, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#F7A8B8";
        }
      }

      // Pet portrait.
      c.drawImage(img, (W - 400) / 2, 56, 400, 400);

      // Name + date + line.
      c.textAlign = "center";
      c.fillStyle = fs.ink;
      c.font = `64px ${DISPLAY_FONT}`;
      c.fillText(pet.name, W / 2, 530);
      c.font = `28px ${BODY_FONT}`;
      c.fillStyle = fs.sub;
      c.fillText(`${formatDate(Date.now())} · ${poseDef.name}`, W / 2, 580);
      c.font = `34px ${DISPLAY_FONT}`;
      c.fillStyle = fs.ink;
      const words = line.split("");
      let cur = "";
      const wrapped: string[] = [];
      for (const ch of words) {
        if (c.measureText(cur + ch).width > W - 170 && cur) { wrapped.push(cur); cur = ch; }
        else cur += ch;
      }
      if (cur) wrapped.push(cur);
      wrapped.slice(0, 3).forEach((l, i) => c.fillText(l, W / 2, 660 + i * 50));
      c.font = `30px ${DISPLAY_FONT}`;
      c.fillStyle = fs.accent;
      c.fillText("云宠小窝 · 相册", W / 2, 900);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("canvas produced no image");
      const nowD = new Date();
      const dateStr = `${nowD.getFullYear()}${`${nowD.getMonth() + 1}`.padStart(2, "0")}${`${nowD.getDate()}`.padStart(2, "0")}`;
      const safeName = pet.name.replace(/[\\/:*?"<>|]/g, "").trim() || "小宠物";
      const fileName = `${safeName}的照片-${dateStr}.png`;
      const file = new File([blob], fileName, { type: "image/png" });
      let delivered = false;
      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          delivered = true;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") delivered = true;
        }
      }
      if (!delivered) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      // Record the keepsake in the album's 相册 section (once per
      // frame+pose+line combination per modal session).
      const key = `${frame}:${pose}:${line}`;
      if (recordedRef.current !== key) {
        recordedRef.current = key;
        recordMut.mutate({ frame, pose, line });
      }
      setSaved(true);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45" role="dialog" aria-label={`给${pet.name}拍照`}>
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-6">
        <div className="fade-up relative w-full max-w-[330px] rounded-[2rem] p-2.5 shadow-2xl" style={{ background: fs.outer }}>
          <div className="relative overflow-hidden rounded-[1.6rem] px-5 pb-5 pt-5 ring-1" style={{ background: fs.inner, ["--tw-ring-color" as string]: fs.ring }}>
            {frame === "star" && (
              <>
                <Star className="absolute left-3 top-3 h-4 w-4 text-[#FFE9A8]" fill="currentColor" aria-hidden="true" />
                <Star className="absolute right-3 top-3 h-4 w-4 text-[#FFE9A8]" fill="currentColor" aria-hidden="true" />
                <Star className="absolute bottom-3 left-3 h-4 w-4 text-[#FFE9A8]" fill="currentColor" aria-hidden="true" />
                <Star className="absolute bottom-3 right-3 h-4 w-4 text-[#FFE9A8]" fill="currentColor" aria-hidden="true" />
              </>
            )}
            {frame === "garden" && (
              <>
                <Sun className="absolute left-3 top-3 h-5 w-5 text-[#F5B942]" aria-hidden="true" />
                <Sparkles className="absolute right-3 top-3 h-4 w-4 text-[#4E8A5A]/60" aria-hidden="true" />
              </>
            )}
            <div ref={petArtRef} className="mx-auto w-52 max-w-[70%]">
              <div className={pose === "surprised" ? "pet-bounce" : ""} style={pose === "surprised" ? { animationIterationCount: 3 } : undefined}>
                <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression={poseDef.expr} outfit={pet.outfit} bandaid={pet.bandaid} />
              </div>
            </div>
            <p className="font-display text-center text-3xl leading-tight" style={{ color: fs.ink }}>{pet.name}</p>
            <p className="mt-1 text-center text-xs" style={{ color: fs.sub }}>{formatDate(Date.now())} · {poseDef.name}</p>
            <p className="font-display mx-auto mt-2 min-h-12 max-w-[16rem] text-center text-base leading-relaxed" style={{ color: fs.ink }}>
              {line}
            </p>
            <p className="font-display mt-2 text-center text-sm" style={{ color: fs.accent }}>云宠小窝 · 相册</p>
          </div>
        </div>

        {/* frame picker */}
        <div className="fade-up mt-4 w-full max-w-[330px] rounded-3xl bg-[var(--surface)] p-3 shadow" role="group" aria-label="选择相框">
          <div className="grid grid-cols-3 gap-2">
            {PHOTO_FRAMES.map((f) => (
              <button key={f.id} type="button" onClick={() => { setFrame(f.id); setSaved(false); }}
                aria-pressed={frame === f.id}
                className={`min-h-11 rounded-2xl px-2 py-2 text-center transition active:scale-95 ${frame === f.id ? "bg-[var(--accent)] text-white shadow" : "bg-[var(--surface-alt)] text-[var(--text)]"}`}>
                <span className="font-display block text-sm">{f.name}</span>
                <span className={`mt-0.5 block text-[10px] leading-tight ${frame === f.id ? "text-white/85" : "text-[var(--dim)]"}`}>{f.desc}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PHOTO_POSES.map((p) => (
              <button key={p.id} type="button" onClick={() => { setPose(p.id); setSaved(false); }}
                aria-pressed={pose === p.id}
                className={`flex min-h-11 items-center justify-center gap-1 rounded-2xl px-2 py-2 font-display text-sm transition active:scale-95 ${pose === p.id ? "bg-[var(--accent)] text-white shadow" : "bg-[var(--surface-alt)] text-[var(--text)]"}`}>
                {p.id === "love" && <Heart className="h-3.5 w-3.5" aria-hidden="true" />}
                {p.name}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setLineIdx((i) => i + 1); setSaved(false); }}
            className="mt-2 min-h-9 w-full rounded-full py-1.5 text-xs font-semibold text-[var(--dim)] transition active:scale-95">
            换一句照片旁白
          </button>
        </div>

        <div className="fade-up mt-3 flex w-full max-w-[330px] items-center gap-2">
          <button
            type="button"
            onClick={() => { void saveImage(); }}
            disabled={saving}
            aria-label="拍下这张照片并保存"
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-60"
          >
            {saved ? <Check className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
            {saving ? "正在冲洗照片…" : saved ? "存好啦，再拍一张" : "拍下来 · 保存照片"}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭拍照"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] shadow transition active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {saved && !saveFailed && (
          <p className="fade-up mt-3 flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow" role="status">
            <Camera className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            照片存好啦，也收进纪念册的「相册」里啦
          </p>
        )}
        {saveFailed && (
          <p className="fade-up mt-3 max-w-[330px] rounded-2xl bg-[var(--surface)] px-4 py-2.5 text-center text-sm leading-relaxed text-[var(--text)] shadow" role="status">
            保存没成功也没关系——长按照片截图保存也可以哦
          </p>
        )}
      </div>
    </div>
  );
}
