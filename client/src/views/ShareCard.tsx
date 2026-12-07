import { useMemo, useRef, useState } from "react";
import { Camera, Download, PawPrint, RefreshCw, X } from "lucide-react";
import { formatDate, type Catalog, type GameState, type Pet } from "../lib";
import { PetSvg } from "../PetSvg";

// ---------- Canvas helpers (browser built-ins only, no external libs) ----------

function roundRectPath(
  c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number,
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** A soft paw print drawn from ellipses: one pad, four toes. */
function drawPaw(
  c: CanvasRenderingContext2D, cx: number, cy: number, size: number,
  rotateDeg: number, color: string, alpha: number,
) {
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

/** Greedy per-character wrap so Chinese copy breaks naturally. */
function wrapText(c: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const ch of text) {
    if (c.measureText(cur + ch).width > maxWidth && cur) {
      lines.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const DISPLAY_FONT = '"ZCOOL KuaiLe","PingFang SC","Microsoft YaHei",sans-serif';
const BODY_FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

/**
 * The keepsake share card: a vertical portrait card (pet portrait, name,
 * personality, adoption date, days together, one warm line, and the
 * 云宠小窝 signature) that the player can save as a PNG drawn with the
 * browser's own Canvas — a purely local keepsake, nothing is uploaded,
 * posted, ranked or compared anywhere.
 */
export function ShareCardModal({
  state, catalog, initialLine, onClose,
}: {
  state: GameState;
  catalog: Catalog;
  /** A line captured from a "值得抓拍" moment; joins the pool as the
   *  first candidate when present. */
  initialLine?: string;
  onClose: () => void;
}) {
  const pet = state.pet as Pet;
  const info = catalog.species.find((s) => s.id === pet.speciesId);
  const lines = useMemo(() => {
    const pool = catalog.cardLines.map((l) => l.replaceAll("{name}", pet.name));
    const extra = initialLine?.trim();
    return extra && !pool.includes(extra) ? [extra, ...pool] : pool;
  }, [catalog.cardLines, initialLine, pet.name]);
  const [lineIdx, setLineIdx] = useState(0);
  const line = lines[lineIdx % lines.length] ?? "";
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const petArtRef = useRef<HTMLDivElement>(null);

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

      // Soft peach background + cream inner panel.
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#FFE9D2");
      bg.addColorStop(1, "#FFD9C4");
      roundRectPath(c, 0, 0, W, H, 48);
      c.fillStyle = bg;
      c.fill();
      roundRectPath(c, 26, 26, W - 52, H - 52, 38);
      c.fillStyle = "#FFFDF8";
      c.fill();
      c.strokeStyle = "#F3C9A8";
      c.lineWidth = 3;
      c.stroke();

      // Paw-print corners.
      drawPaw(c, 84, 84, 44, -18, "#F59E6C", 0.35);
      drawPaw(c, W - 84, 84, 44, 18, "#F2708A", 0.28);
      drawPaw(c, 84, H - 92, 44, 24, "#F2708A", 0.22);
      drawPaw(c, W - 84, H - 92, 44, -24, "#F59E6C", 0.3);

      // Pet portrait.
      c.drawImage(img, (W - 400) / 2, 56, 400, 400);

      // Name.
      c.textAlign = "center";
      c.fillStyle = "#5B4636";
      c.font = `64px ${DISPLAY_FONT}`;
      c.fillText(pet.name, W / 2, 520);

      // Personality + breed chip.
      const chipText = `性格 · ${pet.personality}${info ? `  ·  ${info.breed}` : ""}`;
      c.font = `30px ${BODY_FONT}`;
      const chipW = c.measureText(chipText).width + 56;
      roundRectPath(c, (W - chipW) / 2, 552, chipW, 52, 26);
      c.fillStyle = "rgba(242,112,138,0.14)";
      c.fill();
      c.strokeStyle = "rgba(242,112,138,0.45)";
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = "#E0526E";
      c.fillText(chipText, W / 2, 588);

      // Adoption date + days together.
      c.font = `30px ${BODY_FONT}`;
      c.fillStyle = "#5B4636";
      c.fillText(`领养日期 · ${formatDate(pet.adoptedAt)}`, W / 2, 664);
      c.fillText(`陪伴 · 第 ${pet.daysTogether} 天`, W / 2, 710);

      drawPaw(c, W / 2, 752, 26, 0, "#F2708A", 0.55);

      // The warm line, wrapped.
      c.font = `33px ${DISPLAY_FONT}`;
      c.fillStyle = "#7A5F4C";
      const wrapped = wrapText(c, line, W - 170).slice(0, 3);
      wrapped.forEach((l, i) => c.fillText(l, W / 2, 806 + i * 48));

      // Signature.
      c.font = `30px ${DISPLAY_FONT}`;
      c.fillStyle = "#E0526E";
      c.fillText("云宠小窝", W / 2, 916);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("canvas produced no image");
      // The file name: pet name (path-hostile characters stripped) +
      // today's date, so a phone gallery full of cards stays sortable.
      const nowD = new Date();
      const dateStr = `${nowD.getFullYear()}${`${nowD.getMonth() + 1}`.padStart(2, "0")}${`${nowD.getDate()}`.padStart(2, "0")}`;
      const safeName = pet.name.replace(/[\\/:*?"<>|]/g, "").trim() || "小宠物";
      const fileName = `${safeName}的小窝卡-${dateStr}.png`;
      // On mobile browsers the most reliable "save this image" path is
      // the system share sheet with the actual file attached (it offers
      // 保存到相册/文件 directly and always keeps the file name). Where
      // file sharing is unavailable, fall back to the classic anchor
      // download with the same name.
      const file = new File([blob], fileName, { type: "image/png" });
      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setSaved(true);
          return;
        } catch (err) {
          // The player closed the share sheet — that is a choice, not
          // a failure; don't fall through and download behind their back.
          if (err instanceof DOMException && err.name === "AbortError") {
            setSaved(true);
            return;
          }
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setSaved(true);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45" role="dialog" aria-label={`${pet.name}的分享卡`}>
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-6">
        {/* the card */}
        <div className="fade-up relative w-full max-w-[330px] rounded-[2rem] bg-gradient-to-b from-[#FFE9D2] to-[#FFD9C4] p-2.5 shadow-2xl">
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[#FFFDF8] px-5 pb-5 pt-4 ring-1 ring-[#F3C9A8]">
            <PawPrint className="absolute left-2 top-2 h-8 w-8 rotate-[-18deg] text-[#F59E6C]/35" aria-hidden="true" />
            <PawPrint className="absolute right-2 top-2 h-8 w-8 rotate-[18deg] text-[#F2708A]/30" aria-hidden="true" />
            <PawPrint className="absolute bottom-2 left-2 h-8 w-8 rotate-[24deg] text-[#F2708A]/20" aria-hidden="true" />
            <PawPrint className="absolute bottom-2 right-2 h-8 w-8 rotate-[-24deg] text-[#F59E6C]/30" aria-hidden="true" />

            <div ref={petArtRef} className="mx-auto w-52 max-w-[70%]">
              <PetSvg speciesId={pet.speciesId} stage={pet.stage} expression="happy" outfit={pet.outfit} bandaid={pet.bandaid} />
            </div>
            <p className="font-display text-center text-3xl leading-tight text-[#5B4636]">{pet.name}</p>
            <p className="mt-2 text-center">
              <span className="rounded-full bg-[#F2708A]/15 px-3 py-1 text-xs font-bold text-[#E0526E] ring-1 ring-[#F2708A]/40">
                性格 · {pet.personality}{info ? ` · ${info.breed}` : ""}
              </span>
            </p>
            <div className="mt-3 space-y-1 text-center text-sm text-[#5B4636]">
              <p>领养日期 · {formatDate(pet.adoptedAt)}</p>
              <p>陪伴 · 第 {pet.daysTogether} 天</p>
            </div>
            <p className="mt-3 flex justify-center" aria-hidden="true">
              <PawPrint className="h-4 w-4 text-[#F2708A]/60" />
            </p>
            <p className="font-display mx-auto mt-2 min-h-12 max-w-[16rem] text-center text-base leading-relaxed text-[#7A5F4C]">
              {line}
            </p>
            <p className="font-display mt-3 text-center text-sm text-[#E0526E]">云宠小窝</p>
          </div>
        </div>

        {/* controls */}
        <div className="fade-up mt-4 flex w-full max-w-[330px] items-center gap-2">
          <button
            type="button"
            onClick={() => { setLineIdx((i) => i + 1); setSaved(false); }}
            aria-label="换一句卡片文案"
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2.5 font-display text-sm text-[var(--text)] shadow transition active:scale-95"
          >
            <RefreshCw className="h-4 w-4 text-[var(--peach)]" aria-hidden="true" /> 换一句
          </button>
          <button
            type="button"
            onClick={() => { void saveImage(); }}
            disabled={saving}
            aria-label="保存分享卡图片"
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 font-display text-sm text-white shadow transition active:scale-95 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> {saving ? "正在画卡片…" : "保存图片"}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭分享卡"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] shadow transition active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {saved && !saveFailed && (
          <p className="fade-up mt-3 flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow" role="status">
            <Camera className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            卡片存好啦，去相册里看看吧
          </p>
        )}
        {saveFailed && (
          <p className="fade-up mt-3 max-w-[330px] rounded-2xl bg-[var(--surface)] px-4 py-2.5 text-center text-sm leading-relaxed text-[var(--text)] shadow" role="status">
            保存没成功也没关系——长按卡片截图保存也可以哦
          </p>
        )}
      </div>
    </div>
  );
}
