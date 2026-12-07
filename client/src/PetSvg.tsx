// Hand-drawn SVG pets. Every pet is drawn from the same round, big-headed
// template, parameterised by species/coat colours, growth stage, expression,
// and worn outfit items. No emoji, no stock art.

export type PetExpression =
  | "normal" | "happy" | "love" | "sleepy" | "sleeping" | "hungry" | "dirty" | "eat"
  | "surprised" | "sick" | "miss";

export interface CoatDef {
  kind: "cat" | "dog" | "rabbit" | "hamster" | "parrot" | "duck" | "chinchilla" | "ferret" | "hedgehog" | "turtle" | "goldfish";
  main: string; belly: string; marking: string; marking2: string;
  pattern: "tabby" | "cow" | "calico" | "plain";
  earInner: string;
}

export const COATS: Record<string, CoatDef> = {
  "cat-orange": { kind: "cat", main: "#F6A84C", belly: "#FFE7C7", marking: "#DE7E2C", marking2: "#DE7E2C", pattern: "tabby", earInner: "#FFB7A5" },
  "cat-cow": { kind: "cat", main: "#FFFFFF", belly: "#FFFFFF", marking: "#3B3B3B", marking2: "#3B3B3B", pattern: "cow", earInner: "#FFB7A5" },
  "cat-calico": { kind: "cat", main: "#FFF6EA", belly: "#FFFFFF", marking: "#E8893B", marking2: "#4A3728", pattern: "calico", earInner: "#FFB7A5" },
  "dog-cream": { kind: "dog", main: "#F7DFAF", belly: "#FFF3DC", marking: "#E3B26A", marking2: "#E3B26A", pattern: "plain", earInner: "#F2A18E" },
  "dog-choco": { kind: "dog", main: "#A9744F", belly: "#DCB287", marking: "#7C4F30", marking2: "#7C4F30", pattern: "plain", earInner: "#8A5A38" },
  "rabbit-white": { kind: "rabbit", main: "#FFFFFF", belly: "#FFFFFF", marking: "#F2B8C6", marking2: "#F2B8C6", pattern: "plain", earInner: "#FFC9D6" },
  "hamster-gold": { kind: "hamster", main: "#F2C894", belly: "#FFF3DC", marking: "#D9A45F", marking2: "#D9A45F", pattern: "plain", earInner: "#F6B8A0" },
  "parrot-budgie": { kind: "parrot", main: "#7FC96B", belly: "#DFF2C8", marking: "#4E9BD8", marking2: "#F5B942", pattern: "plain", earInner: "#F5B942" },
  "duck-call": { kind: "duck", main: "#FFFFFF", belly: "#FFF8E7", marking: "#F5B942", marking2: "#F59E6C", pattern: "plain", earInner: "#F5B942" },
  "chinchilla-grey": { kind: "chinchilla", main: "#B8BEC9", belly: "#EDEFF3", marking: "#8A919E", marking2: "#6E7582", pattern: "plain", earInner: "#F2B8C6" },
  "ferret-sable": { kind: "ferret", main: "#E8DCC8", belly: "#FFF6E8", marking: "#5B4636", marking2: "#8A6F4D", pattern: "plain", earInner: "#F2B8C6" },
  "hedgehog-brown": { kind: "hedgehog", main: "#C9A87C", belly: "#FFF3DC", marking: "#7C5A36", marking2: "#5B4636", pattern: "plain", earInner: "#F2B8C6" },
  "turtle-land": { kind: "turtle", main: "#8FBF7F", belly: "#F2E3B3", marking: "#5F8F4E", marking2: "#7A6A3A", pattern: "plain", earInner: "#F2E3B3" },
  "goldfish-red": { kind: "goldfish", main: "#F2762E", belly: "#FFD9A8", marking: "#D9531E", marking2: "#FFFFFF", pattern: "plain", earInner: "#FFD9A8" },
};

const BLUSH = "#FF9D9D";

function Eyes({ expr, eyeR, lidColor, look }: {
  expr: PetExpression; eyeR: number; lidColor: string;
  look: { x: number; y: number };
}) {
  const cy = 96;
  if (expr === "happy" || expr === "love" || expr === "eat") {
    // Happy closed arcs (eat = happy too, mouth differs)
    return (
      <g stroke="#4A3428" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d={`M ${120 - 26 - 9} ${cy} Q ${120 - 26} ${cy - 10} ${120 - 26 + 9} ${cy}`} />
        <path d={`M ${120 + 26 - 9} ${cy} Q ${120 + 26} ${cy - 10} ${120 + 26 + 9} ${cy}`} />
      </g>
    );
  }
  if (expr === "sleeping") {
    return (
      <g stroke="#4A3428" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d={`M ${120 - 26 - 9} ${cy - 2} Q ${120 - 26} ${cy + 5} ${120 - 26 + 9} ${cy - 2}`} />
        <path d={`M ${120 + 26 - 9} ${cy - 2} Q ${120 + 26} ${cy + 5} ${120 + 26 + 9} ${cy - 2}`} />
      </g>
    );
  }
  if (expr === "surprised") {
    // Wide round eyes under high arched brows: "you're back!!"
    return (
      <g>
        <g stroke="#4A3428" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.85">
          <path d={`M ${120 - 26 - eyeR} ${cy - eyeR - 9} Q ${120 - 26} ${cy - eyeR - 15} ${120 - 26 + eyeR} ${cy - eyeR - 9}`} />
          <path d={`M ${120 + 26 - eyeR} ${cy - eyeR - 9} Q ${120 + 26} ${cy - eyeR - 15} ${120 + 26 + eyeR} ${cy - eyeR - 9}`} />
        </g>
        {[120 - 26, 120 + 26].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={cy} rx={eyeR * 1.28} ry={eyeR * 1.5} fill="#4A3428" />
            <circle cx={cx - eyeR * 0.4} cy={cy - eyeR * 0.5} r={eyeR * 0.5} fill="#FFF" />
            <circle cx={cx + eyeR * 0.45} cy={cy + eyeR * 0.4} r={eyeR * 0.26} fill="#FFF" opacity="0.9" />
          </g>
        ))}
      </g>
    );
  }
  if (expr === "sick") {
    // Droopy half-lidded eyes, pupils small and low: under the weather,
    // but still soft — a sniffle, never a scare.
    return (
      <g>
        {[120 - 26, 120 + 26].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={cy + 3} rx={eyeR * 0.92} ry={eyeR + 1} fill="#4A3428" />
            <circle cx={cx - eyeR * 0.25} cy={cy + 1} r={eyeR * 0.3} fill="#FFF" opacity="0.85" />
            <rect x={cx - eyeR - 2} y={cy - eyeR - 4} width={(eyeR + 2) * 2} height={eyeR * 1.15} rx={eyeR * 0.4} fill={lidColor} />
          </g>
        ))}
        <path d="M 168 118 q 3.5 5 0 7.5 q -3.5 -2.5 0 -7.5" fill="#A8D8EA" opacity="0.9" />
      </g>
    );
  }
  const lookDown = expr === "hungry" ? 6 : 0;
  // Pupils drift toward the last touch point: "it's looking at me".
  const lookX = Math.max(-1, Math.min(1, look.x)) * 2.6;
  const lookY = Math.max(-1, Math.min(1, look.y)) * 1.8;
  return (
    <>
    {(expr === "hungry" || expr === "miss") && (
      // Worried little brows, inner ends raised: "I'm hungry…" — or,
      // with the tear glints below, "I missed you…" — at a glance.
      <g stroke="#4A3428" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.8">
        <path d={`M ${120 - 26 - eyeR - 3} ${cy - eyeR - 5} L ${120 - 26 + eyeR + 1} ${cy - eyeR - 12}`} />
        <path d={`M ${120 + 26 + eyeR + 3} ${cy - eyeR - 5} L ${120 + 26 - eyeR - 1} ${cy - eyeR - 12}`} />
      </g>
    )}
    <g className="pet-blink">
      <g transform={`translate(${lookX} ${lookY})`}>
      {[120 - 26, 120 + 26].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy + lookDown} rx={eyeR} ry={eyeR + 1.5} fill="#4A3428" />
          <circle cx={cx - eyeR * 0.3} cy={cy + lookDown - eyeR * 0.35} r={eyeR * 0.38} fill="#FFF" />
          {expr === "miss" && (
            <circle cx={cx + eyeR * 0.42} cy={cy + lookDown + eyeR * 0.3} r={eyeR * 0.24} fill="#FFF" opacity="0.95" />
          )}
        </g>
      ))}
      </g>
      {expr === "miss" && (
        // Two tiny tear drops gathering at the outer corners — it kept
        // them in the whole time you were gone.
        <g fill="#A8D8EA">
          <path d={`M ${120 - 26 - eyeR - 1} ${cy + eyeR + 1} q 3 4.6 0 6.4 q -3 -1.8 0 -6.4`} />
          <path d={`M ${120 + 26 + eyeR + 1} ${cy + eyeR + 1} q 3 4.6 0 6.4 q -3 -1.8 0 -6.4`} />
        </g>
      )}
      {expr === "sleepy" && (
        <g fill={lidColor}>
          <rect x={120 - 26 - eyeR - 2} y={cy - eyeR - 4} width={(eyeR + 2) * 2} height={eyeR * 1.05} rx={eyeR * 0.4} />
          <rect x={120 + 26 - eyeR - 2} y={cy - eyeR - 4} width={(eyeR + 2) * 2} height={eyeR * 1.05} rx={eyeR * 0.4} />
        </g>
      )}
    </g>
    </>
  );
}

function Mouth({ expr, kind }: { expr: PetExpression; kind: CoatDef["kind"] }) {
  const cy = 112;
  if (expr === "eat") {
    return <ellipse cx={120} cy={cy + 2} rx={8} ry={9} fill="#8A4B3A" />;
  }
  if (expr === "surprised") {
    // A small round "o" of pure delight.
    return <ellipse cx={120} cy={cy + 3} rx={4.6} ry={5.6} fill="#8A4B3A" />;
  }
  if (expr === "sick") {
    // A small wavy line: sniffly, not suffering.
    return (
      <path d={`M 110 ${cy + 2} Q 115 ${cy - 1} 120 ${cy + 2} Q 125 ${cy + 5} 130 ${cy + 2}`}
        stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
    );
  }
  if (expr === "miss") {
    // The tiniest quivering mouth, holding it together until you hug it.
    return (
      <path d={`M 114 ${cy + 3} Q 120 ${cy} 126 ${cy + 3}`}
        stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
    );
  }
  if (expr === "sleepy") {
    return (
      <g>
        <path d={`M 112 ${cy} Q 120 ${cy + 5} 128 ${cy}`} stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse className="pet-yawn" cx={120} cy={cy + 12} rx={7} ry={8} fill="#B96A5B" />
      </g>
    );
  }
  if (expr === "hungry") {
    // A clear little frown with a tiny open whimper below it.
    return (
      <g>
        <path d={`M 110 ${cy + 5} Q 120 ${cy - 3} 130 ${cy + 5}`} stroke="#4A3428" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <ellipse cx={120} cy={cy + 11} rx={4.5} ry={3.4} fill="#8A4B3A" />
      </g>
    );
  }
  if (expr === "happy" || expr === "love") {
    return (
      <g>
        <path d={`M 110 ${cy - 1} Q 120 ${cy + 9} 130 ${cy - 1}`} stroke="#4A3428" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {kind === "dog" && <path d={`M 114 ${cy + 6} Q 120 ${cy + 16} 126 ${cy + 6} Z`} fill="#FF9D9D" />}
      </g>
    );
  }
  if (kind === "rabbit") {
    return (
      <g stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d={`M 120 ${cy - 3} L 120 ${cy + 2}`} />
        <path d={`M 120 ${cy + 2} Q 113 ${cy + 7} 108 ${cy + 2}`} />
        <path d={`M 120 ${cy + 2} Q 127 ${cy + 7} 132 ${cy + 2}`} />
      </g>
    );
  }
  // cat / dog default: tiny ω mouth
  return (
    <g stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none">
      <path d={`M 120 ${cy} Q 114 ${cy + 5} 108 ${cy}`} />
      <path d={`M 120 ${cy} Q 126 ${cy + 5} 132 ${cy}`} />
    </g>
  );
}

type Stage = "baby" | "juvenile" | "adult";

/** Coat markings grow in with the pet: a baby's pattern is faint and
 *  sparse, a juvenile's is clear and spreading, and an adult wears the
 *  full, deepest version plus one signature mark of its breed — the
 *  orange tabby's forehead "王", the cow cat's complete black patches,
 *  the lop rabbit's dark ear tips (drawn in Ears), a dog's bold cheek
 *  spot. Same pet, three unmistakably different coats. */
function Markings({ coat, stage }: { coat: CoatDef; stage: Stage }) {
  if (coat.pattern === "tabby") {
    if (stage === "baby") {
      // Two faint little strokes — the stripes are only just arriving.
      return (
        <g stroke={coat.marking} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.35">
          <path d="M 106 54 L 108 62" />
          <path d="M 134 54 L 132 62" />
        </g>
      );
    }
    if (stage === "juvenile") {
      return (
        <g stroke={coat.marking} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6">
          <path d="M 104 52 L 106 62" />
          <path d="M 120 49 L 120 60" />
          <path d="M 136 52 L 134 62" />
          <path d="M 66 148 Q 74 152 76 160" />
          <path d="M 174 148 Q 166 152 164 160" />
        </g>
      );
    }
    // Adult: the forehead stripes have grown together into the tabby's
    // signature "王" mark, and the body stripes are full and deep.
    return (
      <g stroke={coat.marking} strokeLinecap="round" fill="none">
        <g strokeWidth="4.5" opacity="0.95">
          <path d="M 108 50 L 132 50" />
          <path d="M 114 59 L 126 59" />
          <path d="M 108 68 L 132 68" />
          <path d="M 120 48 L 120 70" />
        </g>
        <g strokeWidth="5" opacity="0.9">
          <path d="M 66 148 Q 74 152 76 160" />
          <path d="M 174 148 Q 166 152 164 160" />
          <path d="M 62 163 Q 70 167 72 173" />
          <path d="M 178 163 Q 170 167 168 173" />
        </g>
      </g>
    );
  }
  if (coat.pattern === "cow") {
    if (stage === "baby") {
      // One small, soft-edged patch — the black is still pale grey.
      return (
        <g fill={coat.marking} opacity="0.45">
          <path d="M 92 56 Q 106 46 112 58 Q 102 70 92 66 Q 86 62 92 56 Z" />
        </g>
      );
    }
    if (stage === "juvenile") {
      return (
        <g fill={coat.marking} opacity="0.85">
          <path d="M 84 52 Q 108 38 118 58 Q 104 76 86 70 Q 76 62 84 52 Z" />
          <ellipse cx={168} cy={152} rx={17} ry={13} transform="rotate(18 168 152)" />
        </g>
      );
    }
    // Adult: the complete set of black patches, full strength.
    return (
      <g fill={coat.marking}>
        <path d="M 84 52 Q 108 38 118 58 Q 104 76 86 70 Q 76 62 84 52 Z" />
        <ellipse cx={146} cy={57} rx={10} ry={8} transform="rotate(12 146 57)" />
        <ellipse cx={168} cy={152} rx={17} ry={13} transform="rotate(18 168 152)" />
        <ellipse cx={76} cy={168} rx={12} ry={9} transform="rotate(-14 76 168)" />
        <ellipse cx={62} cy={138} rx={11} ry={9} transform="rotate(-16 62 138)" />
      </g>
    );
  }
  if (coat.pattern === "calico") {
    if (stage === "baby") {
      return (
        <g fill={coat.marking} opacity="0.4">
          <path d="M 88 58 Q 98 50 104 58 Q 98 68 90 66 Q 84 63 88 58 Z" />
        </g>
      );
    }
    if (stage === "juvenile") {
      return (
        <g>
          <path d="M 80 56 Q 96 42 108 54 Q 98 72 84 70 Q 74 64 80 56 Z" fill={coat.marking} opacity="0.75" />
          <path d="M 138 44 Q 156 46 158 62 Q 146 70 136 60 Q 132 50 138 44 Z" fill={coat.marking2} opacity="0.7" />
        </g>
      );
    }
    return (
      <g>
        <path d="M 80 56 Q 96 42 108 54 Q 98 72 84 70 Q 74 64 80 56 Z" fill={coat.marking} />
        <path d="M 138 44 Q 156 46 158 62 Q 146 70 136 60 Q 132 50 138 44 Z" fill={coat.marking2} opacity="0.95" />
        <ellipse cx={170} cy={158} rx={14} ry={11} fill={coat.marking} opacity="0.95" transform="rotate(15 170 158)" />
        <ellipse cx={70} cy={150} rx={11} ry={9} fill={coat.marking2} opacity="0.9" transform="rotate(-12 70 150)" />
      </g>
    );
  }
  // Plain coats (dogs): a cheek spot that deepens as the dog grows; the
  // rabbit's adult mark lives on its ear tips instead (see Ears).
  if (coat.kind === "dog" && stage !== "baby") {
    return (
      <g fill={coat.marking}>
        <ellipse cx={86} cy={126} rx={10} ry={7.5} transform="rotate(-14 86 126)" opacity={stage === "adult" ? 0.85 : 0.35} />
        {stage === "adult" && (
          <ellipse cx={120} cy={56} rx={8.5} ry={6} opacity="0.7" />
        )}
      </g>
    );
  }
  return null;
}

/** Ears grow with the pet too: a baby's are noticeably shorter, an
 *  adult's stand tall — and each kind carries its own adult ear mark
 *  (the lop rabbit's deep-coloured ear tips, the dog's darkened tips). */
function Ears({ coat, stage }: { coat: CoatDef; stage: Stage }) {
  if (coat.kind === "cat") {
    const len = stage === "baby" ? 0.8 : stage === "adult" ? 1.13 : 1;
    return (
      <g>
        <g transform={`translate(88 60) scale(1 ${len}) translate(-88 -60)`}>
          <g className="pet-ear">
            <path d="M 82 62 L 74 22 Q 73 14 80 18 L 106 40 Q 96 56 82 62 Z" fill={coat.main} stroke="rgba(90,60,40,0.12)" strokeWidth="2" />
            <path d="M 84 54 L 80 30 L 98 42 Q 92 50 84 54 Z" fill={coat.earInner} />
          </g>
        </g>
        <g transform={`translate(152 60) scale(1 ${len}) translate(-152 -60)`}>
          <g className="pet-ear">
            <path d="M 158 62 L 166 22 Q 167 14 160 18 L 134 40 Q 144 56 158 62 Z" fill={coat.main} stroke="rgba(90,60,40,0.12)" strokeWidth="2" />
            <path d="M 156 54 L 160 30 L 142 42 Q 148 50 156 54 Z" fill={coat.earInner} />
          </g>
        </g>
      </g>
    );
  }
  if (coat.kind === "dog") {
    const ry = stage === "baby" ? 25 : stage === "adult" ? 34 : 30;
    const tipOpacity = stage === "adult" ? 0.32 : stage === "juvenile" ? 0.14 : 0;
    return (
      <g>
        <g fill={coat.marking}>
          <ellipse className="pet-ear" cx={70} cy={88} rx={17} ry={ry} transform="rotate(14 70 88)" />
          <ellipse className="pet-ear" cx={170} cy={88} rx={17} ry={ry} transform="rotate(-14 170 88)" />
        </g>
        {tipOpacity > 0 && (
          <g fill="rgba(90,50,20,1)">
            <ellipse cx={62} cy={88 + ry - 6} rx={10} ry={7} transform={`rotate(14 62 ${88 + ry - 6})`} opacity={tipOpacity} />
            <ellipse cx={178} cy={88 + ry - 6} rx={10} ry={7} transform={`rotate(-14 178 ${88 + ry - 6})`} opacity={tipOpacity} />
          </g>
        )}
      </g>
    );
  }
  // rabbit: long lop ears drooping beside the head — short and pale as
  // a baby, longest as an adult with the breed's deep ear-tip colour.
  const ry = stage === "baby" ? 34 : stage === "adult" ? 47 : 42;
  const tipCy = 86 + ry - 9;
  const tipFill = "#D4708F";
  const tipOpacity = stage === "adult" ? 0.95 : stage === "juvenile" ? 0.4 : 0;
  return (
    <g>
      <g className="pet-ear">
        <ellipse cx={76} cy={86} rx={14} ry={ry} transform="rotate(10 76 86)" fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={77} cy={90} rx={7} ry={ry - 12} transform="rotate(10 77 90)" fill={coat.earInner} />
        {tipOpacity > 0 && (
          <ellipse cx={70} cy={tipCy} rx={11.5} ry={11} transform={`rotate(10 70 ${tipCy})`} fill={tipFill} opacity={tipOpacity} />
        )}
      </g>
      <g className="pet-ear">
        <ellipse cx={164} cy={86} rx={14} ry={ry} transform="rotate(-10 164 86)" fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={163} cy={90} rx={7} ry={ry - 12} transform="rotate(-10 163 90)" fill={coat.earInner} />
        {tipOpacity > 0 && (
          <ellipse cx={170} cy={tipCy} rx={11.5} ry={11} transform={`rotate(-10 170 ${tipCy})`} fill={tipFill} opacity={tipOpacity} />
        )}
      </g>
    </g>
  );
}

function Tail({ coat }: { coat: CoatDef }) {
  if (coat.kind === "cat") {
    return (
      <g className="pet-tail pet-tail-cat">
        <path d="M 76 178 C 42 174 34 138 52 116"
          fill="none" stroke={coat.main} strokeWidth="14" strokeLinecap="round" />
        {(coat.pattern === "tabby" || coat.pattern === "calico") && (
          <path d="M 41 135 C 42 127 46 120 52 116"
            fill="none" stroke={coat.marking} strokeWidth="13" strokeLinecap="round" opacity="0.8" />
        )}
      </g>
    );
  }
  if (coat.kind === "dog") {
    return (
      <path className="pet-tail pet-tail-dog" d="M 164 172 C 192 164 200 142 192 124"
        fill="none" stroke={coat.main} strokeWidth="13" strokeLinecap="round" />
    );
  }
  return <circle cx={172} cy={182} r={11} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />;
}

export interface OutfitState {
  hat: string | null; scarf: string | null; collar: string | null;
  bow: string | null; body: string | null;
}

const SCARF_COLORS: Record<string, string> = {
  "scarf-red": "#E0526E", "scarf-blue": "#5B8DEF", "scarf-mint": "#3FA97C",
};

function Outfit({ outfit }: { outfit: OutfitState }) {
  const scarfColor = outfit.scarf ? (SCARF_COLORS[outfit.scarf] ?? "#5B8DEF") : null;
  return (
    <g>
      {outfit.body === "cape-star" && (
        <g>
          <path d="M 70 138 Q 52 168 58 198 Q 78 206 92 198 L 88 146 Z" fill="#6C5BA6" />
          <path d="M 170 138 Q 188 168 182 198 Q 162 206 148 198 L 152 146 Z" fill="#6C5BA6" />
          <path d="M 66 196 Q 120 210 174 196 L 174 204 Q 120 216 66 204 Z" fill="#5D4E96" />
          <g fill="#FFE066">
            <path d="M 68 158 l 1.7 3.8 3.8 1.7 -3.8 1.7 -1.7 3.8 -1.7 -3.8 -3.8 -1.7 3.8 -1.7 Z" />
            <path d="M 170 168 l 1.5 3.3 3.3 1.5 -3.3 1.5 -1.5 3.3 -1.5 -3.3 -3.3 -1.5 3.3 -1.5 Z" />
            <path d="M 84 188 l 1.3 2.9 2.9 1.3 -2.9 1.3 -1.3 2.9 -1.3 -2.9 -2.9 -1.3 2.9 -1.3 Z" />
          </g>
        </g>
      )}
      {outfit.body === "vest-blue" && (
        <g>
          <path d="M 76 140 Q 120 156 164 140 L 168 182 Q 120 198 72 182 Z" fill="#5B8DEF" />
          <path d="M 104 148 L 120 168 L 136 148 L 132 186 Q 120 190 108 186 Z" fill="#EAF2FE" />
          <rect x={82} y={166} width={13} height={10} rx={2.5} fill="#4A7BD0" />
          <rect x={145} y={166} width={13} height={10} rx={2.5} fill="#4A7BD0" />
          <circle cx={120} cy={176} r={2.4} fill="#F5B942" />
          <circle cx={120} cy={184} r={2.4} fill="#F5B942" />
        </g>
      )}
      {outfit.collar && outfit.collar !== "bowtie-red" && (
        <g>
          <path d="M 88 132 Q 120 146 152 132 L 152 142 Q 120 156 88 142 Z" fill={outfit.collar === "collar-star" ? "#7FB3D5" : "#F2708A"} />
          {outfit.collar === "collar-bell"
            ? <g><circle cx={120} cy={150} r={6.5} fill="#F5B942" stroke="#D99A26" strokeWidth="1.5" /><circle cx={120} cy={152.5} r={1.8} fill="#D99A26" /></g>
            : <path d="M 120 143 L 122.4 148.2 L 128 148.6 L 123.8 152.2 L 125.2 157.6 L 120 154.6 L 114.8 157.6 L 116.2 152.2 L 112 148.6 L 117.6 148.2 Z" fill="#FFE066" stroke="#D99A26" strokeWidth="1" />}
        </g>
      )}
      {outfit.scarf && scarfColor && (
        <g>
          <path d="M 84 128 Q 120 144 156 128 L 158 142 Q 120 158 82 142 Z" fill={scarfColor} />
          <path d="M 138 142 L 150 142 L 146 172 L 134 170 Z" fill={scarfColor} />
          <path d="M 135 166 L 147 168" stroke="rgba(255,255,255,0.6)" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {/* The bowtie is drawn after the scarf on purpose: worn together, the
          bowtie sits on top of the scarf band instead of disappearing
          underneath it. Worn alone, it renders exactly as before. */}
      {outfit.collar === "bowtie-red" && (
        <g transform="translate(120 141)">
          <path d="M -3 0 L -19 -9 Q -21 0 -19 9 Z" fill="#D63A54" />
          <path d="M 3 0 L 19 -9 Q 21 0 19 9 Z" fill="#D63A54" />
          <path d="M -3 0 L -19 -9 Q -21 0 -19 9 Z" fill="#E0526E" opacity="0.55" transform="scale(0.72)" />
          <path d="M 3 0 L 19 -9 Q 21 0 19 9 Z" fill="#E0526E" opacity="0.55" transform="scale(0.72)" />
          <rect x={-5} y={-6} width={10} height={12} rx={3.5} fill="#B92C46" />
        </g>
      )}
      {outfit.bow === "clip-sunflower" && (
        <g transform="translate(160 42) rotate(12)">
          <g fill="#FFC93D">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} cx={0} cy={-8.5} rx={3.6} ry={6} transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx={0} cy={0} r={5.6} fill="#8A5A2B" />
          <circle cx={-1.6} cy={-1.4} r={1.1} fill="#6E4520" />
          <circle cx={1.8} cy={0.8} r={1.1} fill="#6E4520" />
          <circle cx={-0.4} cy={2.4} r={1.1} fill="#6E4520" />
        </g>
      )}
      {outfit.bow === "clip-strawberry" && (
        <g transform="translate(159 43) rotate(14)">
          <path d="M 0 -3 C -8 -3 -10 3 -7 8 C -4.5 12 -1.5 14 0 15 C 1.5 14 4.5 12 7 8 C 10 3 8 -3 0 -3 Z" fill="#F0566B" />
          <path d="M -6 -3 Q 0 -9 6 -3 Q 3 -1.5 0 -2.5 Q -3 -1.5 -6 -3 Z" fill="#5FA860" />
          <path d="M 0 -5 L 0 -9" stroke="#5FA860" strokeWidth="2" strokeLinecap="round" />
          <g fill="#FFE9EC">
            <circle cx={-3.4} cy={4} r={0.9} /><circle cx={3.2} cy={5} r={0.9} />
            <circle cx={0} cy={8.5} r={0.9} /><circle cx={-1.8} cy={11} r={0.9} />
          </g>
          <ellipse cx={-3} cy={2} rx={2.2} ry={3.4} fill="#FFF" opacity="0.35" />
        </g>
      )}
      {(outfit.bow === "bow-pink" || outfit.bow === "bow-blue") && (
        <g transform="translate(158 44) rotate(18)">
          <path d="M 0 0 L -15 -9 L -15 9 Z" fill={outfit.bow === "bow-pink" ? "#F78BA0" : "#7FB3D5"} />
          <path d="M 0 0 L 15 -9 L 15 9 Z" fill={outfit.bow === "bow-pink" ? "#F78BA0" : "#7FB3D5"} />
          <circle cx={0} cy={0} r={5} fill={outfit.bow === "bow-pink" ? "#E0526E" : "#4A7FB5"} />
        </g>
      )}
      {outfit.hat === "party-hat" && (
        <g transform="translate(120 34)">
          <path d="M -17 10 L -12 -10 L -4 2 L 0 -14 L 4 2 L 12 -10 L 17 10 Z" fill="#F5B942" stroke="#D99A26" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x={-17} y={9} width={34} height={6} rx={3} fill="#E0526E" />
          <circle cx={0} cy={-14} r={3.4} fill="#F2708A" />
          <circle cx={-12} cy={-10} r={2.6} fill="#A8D8EA" />
          <circle cx={12} cy={-10} r={2.6} fill="#A8D8EA" />
          <circle cx={0} cy={1} r={2.6} fill="#FFF" opacity="0.85" />
        </g>
      )}
      {outfit.hat === "hat-straw" && (
        <g>
          <ellipse cx={120} cy={42} rx={46} ry={10} fill="#F2D38A" stroke="#DDBB62" strokeWidth="2" />
          <path d="M 94 42 Q 96 16 120 15 Q 144 16 146 42 Z" fill="#F7DE9C" stroke="#DDBB62" strokeWidth="2" />
          <path d="M 95 34 Q 120 28 145 34" stroke="#F2708A" strokeWidth="5" fill="none" />
        </g>
      )}
      {outfit.hat === "hat-knit" && (
        <g>
          <path d="M 82 48 Q 84 12 120 11 Q 156 12 158 48 Q 120 36 82 48 Z" fill="#8FBF9F" />
          <rect x={80} y={42} width={80} height={11} rx={5.5} fill="#74A985" />
          <circle cx={120} cy={10} r={8} fill="#FFF3F6" stroke="#E8CBD4" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

export type PetPace = "calm" | "normal" | "lively";

export interface PetSvgProps {
  speciesId: string;
  stage?: "baby" | "juvenile" | "adult";
  expression?: PetExpression;
  outfit?: OutfitState;
  showPaw?: boolean;
  className?: string;
  /** Pupil gaze offset, -1..1 on each axis, toward the last touch point. */
  look?: { x: number; y: number };
  /** Animation tempo: lively when happy, calm (very slow breathing) when sleepy. */
  pace?: PetPace;
  /** The little post-vaccine band-aid on the pet's cheek (about a day). */
  bandaid?: boolean;
}

/** The post-vaccine band-aid: a small beige plaster with a paler pad,
 *  worn at a brave little angle on the cheek. */
function Bandaid({ x, y, rotate = 24 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={-12} y={-4.5} width={24} height={9} rx={4.5} fill="#F2C894" stroke="#D9A45F" strokeWidth="1" />
      <rect x={-4.5} y={-3} width={9} height={6} rx={2} fill="#FBE3BC" />
      <circle cx={-8.5} cy={0} r={1} fill="#D9A45F" />
      <circle cx={8.5} cy={0} r={1} fill="#D9A45F" />
    </g>
  );
}

export function PetSvg({ speciesId, stage = "adult", expression = "normal", outfit, showPaw = false, className, look = { x: 0, y: 0 }, pace = "normal", bandaid = false }: PetSvgProps) {
  const coat = COATS[speciesId] ?? (COATS["cat-orange"] as CoatDef);
  if (coat.kind === "hamster" || coat.kind === "parrot" || coat.kind === "duck" || coat.kind === "chinchilla" || coat.kind === "ferret" || coat.kind === "hedgehog" || coat.kind === "turtle" || coat.kind === "goldfish") {
    const s = stage === "baby" ? 0.8 : stage === "juvenile" ? 1 : 1.15;
    const lift = stage === "adult" ? 8 : 0;
    return (
      <svg viewBox="0 -20 240 240" className={`${className ?? ""} pet-pace-${pace}`} role="img" aria-label="小宠物">
        <ellipse cx={120} cy={200} rx={66} ry={10} fill="rgba(120,80,50,0.14)" />
        <g transform={`translate(0 ${lift}) translate(120 196) scale(${s}) translate(-120 -196)`}>
          {coat.kind === "hamster"
            ? <HamsterArt coat={coat} stage={stage} expression={expression} outfit={outfit} look={look} bandaid={bandaid} />
            : coat.kind === "parrot"
              ? <ParrotArt coat={coat} expression={expression} outfit={outfit} bandaid={bandaid} />
              : <NewPetArt coat={coat} stage={stage} expression={expression} outfit={outfit} look={look} bandaid={bandaid} />}
        </g>
      </svg>
    );
  }
  // Overall size by stage: a baby is a clear size smaller (≈0.8×), a
  // juvenile is the standard build, an adult a clear size larger
  // (≈1.15×). The adult also sits a touch lower in the frame so its
  // taller ears and hat never clip the top of the canvas (the viewBox
  // carries 20 units of headroom for exactly this).
  const scale = stage === "baby" ? 0.8 : stage === "juvenile" ? 1 : 1.15;
  const liftY = stage === "adult" ? 8 : 0;
  const eyeR = stage === "baby" ? 7.5 : 5.8;
  // Body proportions: rounder and shorter as a baby, longer and leaner
  // as an adult.
  const bodyRy = stage === "baby" ? 35 : stage === "adult" ? 41 : 38;
  const bellyRy = stage === "baby" ? 23 : stage === "adult" ? 29 : 26;
  // Head shape: a baby's head is bigger and rounder with big eyes; an
  // adult's face is a little narrower and longer.
  const headT = stage === "baby"
    ? "translate(120 98) scale(1.09 1.05) translate(-120 -98)"
    : stage === "adult"
      ? "translate(120 98) scale(0.96 1.05) translate(-120 -98)"
      : undefined;
  const emptyOutfit: OutfitState = { hat: null, scarf: null, collar: null, bow: null, body: null };
  return (
    <svg viewBox="0 -20 240 240" className={`${className ?? ""} pet-pace-${pace}`} role="img" aria-label="小宠物">
      <ellipse cx={120} cy={200} rx={66} ry={10} fill="rgba(120,80,50,0.14)" />
      <g transform={`translate(0 ${liftY}) translate(120 196) scale(${scale}) translate(-120 -196)`}>
        <Tail coat={coat} />
        <g className="pet-breathe">
          {/* body */}
          <ellipse cx={120} cy={162} rx={54} ry={bodyRy} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
          <ellipse cx={120} cy={170} rx={34} ry={bellyRy} fill={coat.belly} />
          {/* feet */}
          <ellipse cx={94} cy={196} rx={15} ry={8} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" />
          <ellipse cx={146} cy={196} rx={15} ry={8} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" />
          {/* toe beans */}
          <g fill={coat.earInner} opacity="0.85">
            {[94, 146].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy={197.5} rx={4.6} ry={2.9} />
                <circle cx={cx - 6} cy={193.8} r={1.7} />
                <circle cx={cx} cy={192.9} r={1.7} />
                <circle cx={cx + 6} cy={193.8} r={1.7} />
              </g>
            ))}
          </g>
          {/* head — wrapped in the stage's head-shape transform (round
              and big-eyed as a baby, longer-faced as an adult) */}
          <g transform={headT}>
          <Ears coat={coat} stage={stage} />
          <circle cx={120} cy={94} r={50} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
          {/* cheek fur tufts: three soft little spikes on each side of a
              cat's face — the fluff that makes it read as fur, not plastic */}
          {coat.kind === "cat" && (
            <g fill={coat.main}>
              <path d="M 74 92 L 60 98 L 73 103 L 61 111 L 75 113 Z" />
              <path d="M 166 92 L 180 98 L 167 103 L 179 111 L 165 113 Z" />
            </g>
          )}
          {/* head gloss + little tuft */}
          <ellipse cx={98} cy={64} rx={17} ry={10} fill="#FFF" opacity="0.20" transform="rotate(-18 98 64)" />
          <path d="M 106 47 Q 111 31 119 42 Q 124 29 133 45" fill="none" stroke={coat.main} strokeWidth="5" strokeLinecap="round" />
          <Markings coat={coat} stage={stage} />
          <ellipse cx={120} cy={112} rx={26} ry={19} fill={coat.belly} opacity={coat.pattern === "plain" && coat.kind !== "rabbit" ? 0.55 : 0.85} />
          {/* blush */}
          <ellipse cx={84} cy={110} rx={10} ry={6} fill={BLUSH} opacity="0.6" />
          <ellipse cx={156} cy={110} rx={10} ry={6} fill={BLUSH} opacity="0.6" />
          <Eyes expr={expression} eyeR={eyeR} lidColor={coat.main} look={look} />
          {/* nose — the dog's carries a little wet gloss highlight */}
          {coat.kind === "rabbit" ? (
            <path d="M 115 104 Q 120 101 125 104 Q 120 109 115 104 Z" fill="#F28BA8" />
          ) : coat.kind === "dog" ? (
            <g>
              <ellipse cx={120} cy={105} rx={7.5} ry={5.5} fill="#4A3428" />
              <ellipse cx={117.2} cy={102.8} rx={2.6} ry={1.6} fill="#FFF" opacity="0.45" transform="rotate(-16 117.2 102.8)" />
            </g>
          ) : (
            <g>
              <path d="M 115 103 Q 120 100 125 103 Q 120 108 115 103 Z" fill="#E87A7A" />
              <ellipse cx={118} cy={102.6} rx={1.7} ry={1} fill="#FFF" opacity="0.55" />
            </g>
          )}
          <Mouth expr={expression} kind={coat.kind} />
          {coat.kind === "cat" && (
            <g stroke="rgba(90,60,40,0.35)" strokeWidth="1.6" strokeLinecap="round">
              <path d="M 66 100 L 46 96" /><path d="M 66 108 L 47 109" />
              <path d="M 174 100 L 194 96" /><path d="M 174 108 L 193 109" />
            </g>
          )}
          {expression === "dirty" && (
            <g fill="#9C7248" opacity="0.85">
              <ellipse cx={86} cy={140} rx={13} ry={9} transform="rotate(-18 86 140)" />
              <ellipse cx={150} cy={64} rx={11} ry={8} transform="rotate(20 150 64)" />
              <ellipse cx={160} cy={150} rx={12} ry={8} transform="rotate(12 160 150)" />
              <ellipse cx={100} cy={178} rx={15} ry={8} />
              <ellipse cx={66} cy={112} rx={8} ry={6} transform="rotate(-24 66 112)" />
              <ellipse cx={128} cy={186} rx={9} ry={5} />
              <circle cx={140} cy={126} r={4} />
              <circle cx={96} cy={156} r={3.2} />
            </g>
          )}
          </g>
          {showPaw && (
            <g>
              <ellipse cx={176} cy={128} rx={12} ry={16} fill={coat.main} stroke="rgba(90,60,40,0.12)" strokeWidth="1.5" transform="rotate(-18 176 128)" />
              <circle cx={172} cy={118} r={3.4} fill={BLUSH} />
              <circle cx={180} cy={116} r={3.4} fill={BLUSH} />
              <ellipse cx={176} cy={126} rx={5} ry={4.2} fill={BLUSH} />
            </g>
          )}
          {outfit ? <Outfit outfit={outfit} /> : <Outfit outfit={emptyOutfit} />}
          {bandaid && <Bandaid x={161} y={119} />}
        </g>
        {expression === "sleeping" && (
          <g fill="#8FB8D8" fontFamily="inherit" fontWeight="bold">
            <text className="zzz" x={168} y={52} fontSize="19">z</text>
            <text className="zzz zzz-2" x={178} y={44} fontSize="24">z</text>
            <text className="zzz zzz-3" x={190} y={34} fontSize={29}>z</text>
            {/* little dream stars drifting with the z's */}
            <path className="twinkle" d="M 152 30 l 1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8 -4 -4 -1.8 4 -1.8 Z" fill="#FFE066" />
            <path className="twinkle" style={{ animationDelay: "1.1s" }} d="M 204 62 l 1.4 3.1 3.1 1.4 -3.1 1.4 -1.4 3.1 -1.4 -3.1 -3.1 -1.4 3.1 -1.4 Z" fill="#FFE066" />
          </g>
        )}
        {expression === "love" && (
          <g fill="#F2708A">
            <path className="heart-float" d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.55) translate(28 6)" />
            <path className="heart-float" style={{ animationDelay: "0.45s" }} d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.4) translate(268 30)" />
          </g>
        )}
      </g>
    </svg>
  );
}

/** A simplified outfit pass for the two small-body species (hamster,
 *  parrot): hats and ear bows sit at their own head spots, a scarf reads
 *  as a soft neck band. Collars and body pieces stay a cat/dog/rabbit
 *  pleasure — the shop still lets them be bought for a future pet. */
function MiniOutfit({ outfit, hatY, bowX, bowY, scarfY }: {
  outfit?: OutfitState; hatY: number; bowX: number; bowY: number; scarfY: number;
}) {
  if (!outfit) return null;
  const scarfColor = outfit.scarf ? (SCARF_COLORS[outfit.scarf] ?? "#5B8DEF") : null;
  return (
    <g>
      {scarfColor && (
        <path d={`M 92 ${scarfY} Q 120 ${scarfY + 13} 148 ${scarfY} L 148 ${scarfY + 9} Q 120 ${scarfY + 22} 92 ${scarfY + 9} Z`} fill={scarfColor} />
      )}
      {(outfit.bow === "bow-pink" || outfit.bow === "bow-blue") && (
        <g transform={`translate(${bowX} ${bowY}) rotate(18) scale(0.85)`}>
          <path d="M 0 0 L -15 -9 L -15 9 Z" fill={outfit.bow === "bow-pink" ? "#F78BA0" : "#7FB3D5"} />
          <path d="M 0 0 L 15 -9 L 15 9 Z" fill={outfit.bow === "bow-pink" ? "#F78BA0" : "#7FB3D5"} />
          <circle cx={0} cy={0} r={5} fill={outfit.bow === "bow-pink" ? "#E0526E" : "#4A7FB5"} />
        </g>
      )}
      {outfit.bow === "clip-sunflower" && (
        <g transform={`translate(${bowX} ${bowY}) rotate(12) scale(0.9)`}>
          <g fill="#FFC93D">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} cx={0} cy={-8.5} rx={3.6} ry={6} transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx={0} cy={0} r={5.6} fill="#8A5A2B" />
        </g>
      )}
      {outfit.bow === "clip-strawberry" && (
        <g transform={`translate(${bowX} ${bowY}) rotate(14) scale(0.9)`}>
          <path d="M 0 -3 C -8 -3 -10 3 -7 8 C -4.5 12 -1.5 14 0 15 C 1.5 14 4.5 12 7 8 C 10 3 8 -3 0 -3 Z" fill="#F0566B" />
          <path d="M -6 -3 Q 0 -9 6 -3 Q 3 -1.5 0 -2.5 Q -3 -1.5 -6 -3 Z" fill="#5FA860" />
        </g>
      )}
      {outfit.hat === "party-hat" && (
        <g transform={`translate(120 ${hatY})`}>
          <path d="M -17 10 L -12 -10 L -4 2 L 0 -14 L 4 2 L 12 -10 L 17 10 Z" fill="#F5B942" stroke="#D99A26" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x={-17} y={9} width={34} height={6} rx={3} fill="#E0526E" />
          <circle cx={0} cy={-14} r={3.4} fill="#F2708A" />
          <circle cx={-12} cy={-10} r={2.6} fill="#A8D8EA" />
          <circle cx={12} cy={-10} r={2.6} fill="#A8D8EA" />
        </g>
      )}
      {outfit.hat === "hat-straw" && (
        <g transform={`translate(0 ${hatY - 34})`}>
          <ellipse cx={120} cy={42} rx={40} ry={9} fill="#F2D38A" stroke="#DDBB62" strokeWidth="2" />
          <path d="M 98 42 Q 100 20 120 19 Q 140 20 142 42 Z" fill="#F7DE9C" stroke="#DDBB62" strokeWidth="2" />
          <path d="M 99 35 Q 120 30 141 35" stroke="#F2708A" strokeWidth="4.5" fill="none" />
        </g>
      )}
      {outfit.hat === "hat-knit" && (
        <g transform={`translate(0 ${hatY - 32})`}>
          <path d="M 88 46 Q 90 16 120 15 Q 150 16 152 46 Q 120 35 88 46 Z" fill="#8FBF9F" />
          <rect x={86} y={40} width={68} height={10} rx={5} fill="#74A985" />
          <circle cx={120} cy={14} r={7} fill="#FFF3F6" stroke="#E8CBD4" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

/** The golden hamster: one round chubby bundle — big cheek pouches
 *  (always stocked with snacks), tiny round ears, tiny paws, and a
 *  button tail. It reuses the shared Eyes/Mouth so every expression
 *  the other pets make, it makes too. */
function HamsterArt({ coat, stage, expression, outfit, look, bandaid }: {
  coat: CoatDef; stage: Stage; expression: PetExpression;
  outfit?: OutfitState; look: { x: number; y: number }; bandaid: boolean;
}) {
  const eyeR = stage === "baby" ? 7 : 5.4;
  return (
    <g className="pet-breathe">
      {/* button tail */}
      <circle cx={176} cy={176} r={7} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" />
      {/* body: one round bundle */}
      <ellipse cx={120} cy={158} rx={60} ry={44} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
      <ellipse cx={120} cy={168} rx={38} ry={30} fill={coat.belly} />
      {/* feet + tiny front paws */}
      <ellipse cx={96} cy={198} rx={13} ry={7} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" />
      <ellipse cx={144} cy={198} rx={13} ry={7} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" />
      <ellipse cx={94} cy={152} rx={9} ry={11} fill={coat.belly} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" transform="rotate(14 94 152)" />
      <ellipse cx={146} cy={152} rx={9} ry={11} fill={coat.belly} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" transform="rotate(-14 146 152)" />
      {/* head */}
      <g className="pet-ear">
        <circle cx={84} cy={60} r={14} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <circle cx={84} cy={61} r={7.5} fill={coat.earInner} />
      </g>
      <g className="pet-ear">
        <circle cx={156} cy={60} r={14} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <circle cx={156} cy={61} r={7.5} fill={coat.earInner} />
      </g>
      <circle cx={120} cy={96} r={48} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
      <ellipse cx={99} cy={66} rx={15} ry={9} fill="#FFF" opacity="0.20" transform="rotate(-18 99 66)" />
      {/* cheek pouches, forever full of snacks */}
      <ellipse cx={90} cy={114} rx={17} ry={13} fill={coat.belly} opacity="0.95" />
      <ellipse cx={150} cy={114} rx={17} ry={13} fill={coat.belly} opacity="0.95" />
      <ellipse cx={120} cy={110} rx={22} ry={15} fill={coat.belly} opacity="0.8" />
      <ellipse cx={86} cy={108} rx={9} ry={5.5} fill={BLUSH} opacity="0.55" />
      <ellipse cx={154} cy={108} rx={9} ry={5.5} fill={BLUSH} opacity="0.55" />
      <Eyes expr={expression} eyeR={eyeR} lidColor={coat.main} look={look} />
      <g>
        <path d="M 116 103 Q 120 100.5 124 103 Q 120 107 116 103 Z" fill="#E87A7A" />
        <ellipse cx={118.2} cy={102.4} rx={1.5} ry={0.9} fill="#FFF" opacity="0.55" />
      </g>
      <Mouth expr={expression} kind={coat.kind} />
      {/* short little whiskers */}
      <g stroke="rgba(90,60,40,0.30)" strokeWidth="1.4" strokeLinecap="round">
        <path d="M 76 102 L 60 99" /><path d="M 76 109 L 61 110" />
        <path d="M 164 102 L 180 99" /><path d="M 164 109 L 179 110" />
      </g>
      {expression === "dirty" && (
        <g fill="#9C7248" opacity="0.85">
          <ellipse cx={88} cy={140} rx={12} ry={8} transform="rotate(-18 88 140)" />
          <ellipse cx={152} cy={70} rx={10} ry={7} transform="rotate(20 152 70)" />
          <ellipse cx={156} cy={146} rx={11} ry={7} transform="rotate(12 156 146)" />
          <circle cx={104} cy={168} r={3.4} />
        </g>
      )}
      <MiniOutfit outfit={outfit} hatY={36} bowX={152} bowY={52} scarfY={128} />
      {bandaid && <Bandaid x={152} y={112} rotate={-18} />}
      {expression === "sleeping" && (
        <g fill="#8FB8D8" fontFamily="inherit" fontWeight="bold">
          <text className="zzz" x={164} y={54} fontSize="17">z</text>
          <text className="zzz zzz-2" x={174} y={46} fontSize="22">z</text>
          <text className="zzz zzz-3" x={186} y={36} fontSize={27}>z</text>
        </g>
      )}
      {expression === "love" && (
        <g fill="#F2708A">
          <path className="heart-float" d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.5) translate(36 10)" />
          <path className="heart-float" style={{ animationDelay: "0.45s" }} d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.38) translate(272 34)" />
        </g>
      )}
    </g>
  );
}

/** The budgie parrot: a small green bundle with a blue wing, a yellow
 *  crest, long tail feathers and an orange beak that does most of its
 *  talking. Its face is its own (beaks don't do ω mouths), covering the
 *  same expression set in parrot language. */
function ParrotArt({ coat, expression, outfit, bandaid }: {
  coat: CoatDef; expression: PetExpression;
  outfit?: OutfitState; bandaid: boolean;
}) {
  const closed = expression === "happy" || expression === "love" || expression === "eat";
  const shut = expression === "sleeping";
  const droopy = expression === "sleepy" || expression === "sick";
  const wide = expression === "surprised";
  return (
    <g className="pet-breathe">
      {/* long tail feathers */}
      <g strokeLinecap="round" fill="none">
        <path d="M 112 182 L 104 214" stroke={coat.marking} strokeWidth="9" />
        <path d="M 121 184 L 120 218" stroke={coat.marking2} strokeWidth="9" />
        <path d="M 130 182 L 140 212" stroke={coat.main} strokeWidth="9" />
      </g>
      {/* feet */}
      <path d="M 106 196 L 106 204 M 100 204 L 112 204 M 134 196 L 134 204 M 128 204 L 140 204" stroke="#F59E6C" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* body */}
      <ellipse cx={120} cy={148} rx={42} ry={50} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
      <ellipse cx={120} cy={158} rx={27} ry={37} fill={coat.belly} />
      {/* wing with a gentle sway */}
      <g className="pet-ear">
        <ellipse cx={86} cy={148} rx={12} ry={27} fill={coat.marking} transform="rotate(8 86 148)" />
        <path d="M 80 132 Q 88 148 82 166" stroke="rgba(255,255,255,0.5)" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <ellipse cx={154} cy={148} rx={10} ry={23} fill={coat.marking} opacity="0.75" transform="rotate(-8 154 148)" />
      {/* head */}
      <circle cx={120} cy={86} r={37} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
      <ellipse cx={120} cy={94} rx={26} ry={21} fill={coat.belly} opacity="0.85" />
      {/* crest feathers */}
      <g strokeLinecap="round" fill="none">
        <path d="M 108 54 Q 102 38 92 34" stroke={coat.marking2} strokeWidth="6" />
        <path d="M 120 50 Q 120 32 114 26" stroke={coat.marking2} strokeWidth="6" />
        <path d="M 132 54 Q 140 40 150 38" stroke={coat.main} strokeWidth="6" />
      </g>
      {/* budgie forehead bars */}
      <g stroke={coat.marking} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" fill="none">
        <path d="M 104 62 Q 120 57 136 62" />
        <path d="M 106 69 Q 120 64.5 134 69" />
      </g>
      {/* eyes with their white budgie rings */}
      {[103, 137].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={84} r={8} fill="#FFF" opacity="0.9" />
          {closed ? (
            <path d={`M ${cx - 5} 84 Q ${cx} 79.5 ${cx + 5} 84`} stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
          ) : shut ? (
            <path d={`M ${cx - 5} 85 Q ${cx} 88.5 ${cx + 5} 85`} stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <circle cx={cx} cy={84} r={wide ? 5.4 : 4.4} fill="#4A3428" />
              <circle cx={cx - 1.4} cy={82.6} r={1.6} fill="#FFF" />
              {droopy && <rect x={cx - 8} y={74} width={16} height={7.5} rx={3} fill={coat.main} />}
              {expression === "miss" && <circle cx={cx + 2} cy={87} r={1.3} fill="#FFF" />}
            </g>
          )}
        </g>
      ))}
      {expression === "miss" && (
        <g fill="#A8D8EA">
          <path d="M 94 92 q 3 4.6 0 6.4 q -3 -1.8 0 -6.4" />
          <path d="M 146 92 q 3 4.6 0 6.4 q -3 -1.8 0 -6.4" />
        </g>
      )}
      {expression === "sick" && (
        <path d="M 152 106 q 3.5 5 0 7.5 q -3.5 -2.5 0 -7.5" fill="#A8D8EA" opacity="0.9" />
      )}
      {/* beak: the upper does the holding, the lower does the talking */}
      <path d="M 107 90 Q 120 82 133 90 Q 129 103 120 104 Q 111 103 107 90 Z" fill="#F59E6C" stroke="#E8853F" strokeWidth="1.5" />
      <path d={expression === "eat" || expression === "surprised"
        ? "M 112 103 Q 120 101 128 103 Q 124 112 120 112 Q 116 112 112 103 Z"
        : "M 113 102 Q 120 100.5 127 102 Q 123 108 120 108 Q 117 108 113 102 Z"} fill="#E8853F" />
      <ellipse cx={115} cy={89} rx={2.2} ry={1.2} fill="#FFF" opacity="0.5" />
      {/* cheek patches: the budgie's little blue ears-of-honour */}
      <ellipse cx={92} cy={98} rx={5.5} ry={4} fill={coat.marking} opacity="0.8" transform="rotate(-14 92 98)" />
      <ellipse cx={148} cy={98} rx={5.5} ry={4} fill={coat.marking} opacity="0.8" transform="rotate(14 148 98)" />
      <ellipse cx={90} cy={104} rx={7} ry={4.5} fill="#F6A5B8" opacity="0.55" />
      <ellipse cx={150} cy={104} rx={7} ry={4.5} fill="#F6A5B8" opacity="0.55" />
      {expression === "dirty" && (
        <g fill="#9C7248" opacity="0.8">
          <ellipse cx={94} cy={140} rx={11} ry={8} transform="rotate(-16 94 140)" />
          <ellipse cx={146} cy={120} rx={9} ry={7} transform="rotate(14 146 120)" />
          <circle cx={112} cy={176} r={3.4} />
        </g>
      )}
      <MiniOutfit outfit={outfit} hatY={30} bowX={146} bowY={56} scarfY={112} />
      {bandaid && <Bandaid x={146} y={106} rotate={-14} />}
      {expression === "sleeping" && (
        <g fill="#8FB8D8" fontFamily="inherit" fontWeight="bold">
          <text className="zzz" x={158} y={52} fontSize="17">z</text>
          <text className="zzz zzz-2" x={168} y={44} fontSize="22">z</text>
          <text className="zzz zzz-3" x={180} y={34} fontSize={27}>z</text>
        </g>
      )}
      {expression === "love" && (
        <g fill="#F2708A">
          <path className="heart-float" d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.5) translate(30 2)" />
          <path className="heart-float" style={{ animationDelay: "0.45s" }} d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.38) translate(276 26)" />
        </g>
      )}
    </g>
  );
}


/** Art for the six new companions. Each is drawn from its own shapes —
 *  a duck's flat bill and webbed feet, a chinchilla's huge ears and
 *  plume tail, a ferret's long masked body, a hedgehog's spiky back
 *  (which curls into a ball when shy/sleepy), a turtle's patterned
 *  shell, and a goldfish that always lives inside its bowl. */
function NewPetArt({ coat, stage, expression, outfit, look, bandaid }: {
  coat: CoatDef; stage: Stage; expression: PetExpression;
  outfit?: OutfitState; look: { x: number; y: number }; bandaid: boolean;
}) {
  const eyeR = stage === "baby" ? 7 : 5.4;
  const face = (
    <>
      <Eyes expr={expression} eyeR={eyeR} lidColor={coat.main} look={look} />
    </>
  );
  if (coat.kind === "duck") {
    return (
      <g className="pet-breathe">
        <path d="M 168 150 Q 196 138 192 116 Q 182 132 168 134 Z" fill={coat.main} stroke="rgba(90,60,40,0.12)" strokeWidth="2" />
        <ellipse cx={120} cy={162} rx={54} ry={38} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={120} cy={168} rx={34} ry={26} fill={coat.belly} />
        <path d="M 88 196 L 76 204 L 92 206 L 100 200 Z" fill="#F59E6C" />
        <path d="M 152 196 L 164 204 L 148 206 L 140 200 Z" fill="#F59E6C" />
        <circle cx={120} cy={94} r={48} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={99} cy={66} rx={15} ry={9} fill="#FFF" opacity="0.25" transform="rotate(-18 99 66)" />
        <path d="M 108 48 Q 114 34 124 44 Q 128 32 136 46" fill="none" stroke={coat.main} strokeWidth="5" strokeLinecap="round" />
        {face}
        {/* flat call-duck bill */}
        <g>
          <path d="M 98 104 Q 120 96 142 104 Q 140 116 120 118 Q 100 116 98 104 Z" fill="#F5B942" stroke="#D99A26" strokeWidth="1.5" />
          <path d="M 100 108 Q 120 104 140 108" stroke="#D99A26" strokeWidth="1.6" fill="none" />
          <circle cx={110} cy={103} r={1.6} fill="#D99A26" /><circle cx={130} cy={103} r={1.6} fill="#D99A26" />
        </g>
        <ellipse cx={84} cy={112} rx={9} ry={5.5} fill={BLUSH} opacity="0.55" />
        <ellipse cx={156} cy={112} rx={9} ry={5.5} fill={BLUSH} opacity="0.55" />
        {expression === "dirty" && (<g fill="#9C7248" opacity="0.8"><ellipse cx={90} cy={150} rx={11} ry={7} /><circle cx={140} cy={170} r={3.4} /></g>)}
        <MiniOutfit outfit={outfit} hatY={34} bowX={154} bowY={50} scarfY={126} />
        {bandaid && <Bandaid x={156} y={114} rotate={-16} />}
        {expression === "sleeping" && (<g fill="#8FB8D8" fontWeight="bold"><text className="zzz" x={166} y={52} fontSize="17">z</text><text className="zzz zzz-2" x={176} y={44} fontSize="22">z</text></g>)}
      </g>
    );
  }
  if (coat.kind === "chinchilla") {
    return (
      <g className="pet-breathe">
        {/* plume tail */}
        <path className="pet-tail pet-tail-dog" d="M 168 168 Q 202 160 198 124 Q 186 148 166 146 Q 178 158 168 168 Z" fill={coat.marking} opacity="0.85" />
        <ellipse cx={120} cy={162} rx={56} ry={40} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={120} cy={170} rx={36} ry={28} fill={coat.belly} />
        <ellipse cx={94} cy={196} rx={14} ry={7} fill={coat.main} /><ellipse cx={146} cy={196} rx={14} ry={7} fill={coat.main} />
        <g className="pet-ear"><ellipse cx={80} cy={58} rx={17} ry={24} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" transform="rotate(-12 80 58)" /><ellipse cx={80} cy={60} rx={9} ry={15} fill={coat.earInner} transform="rotate(-12 80 60)" /></g>
        <g className="pet-ear"><ellipse cx={160} cy={58} rx={17} ry={24} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" transform="rotate(12 160 58)" /><ellipse cx={160} cy={60} rx={9} ry={15} fill={coat.earInner} transform="rotate(12 160 60)" /></g>
        <circle cx={120} cy={96} r={50} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={98} cy={66} rx={16} ry={9} fill="#FFF" opacity="0.28" transform="rotate(-18 98 66)" />
        {face}
        <path d="M 115 104 Q 120 101 125 104 Q 120 108 115 104 Z" fill="#E87A7A" />
        <Mouth expr={expression} kind="cat" />
        <g stroke="rgba(90,60,40,0.30)" strokeWidth="1.5" strokeLinecap="round"><path d="M 68 100 L 48 96" /><path d="M 68 108 L 49 109" /><path d="M 172 100 L 192 96" /><path d="M 172 108 L 191 109" /></g>
        <ellipse cx={84} cy={110} rx={9} ry={5.5} fill={BLUSH} opacity="0.5" /><ellipse cx={156} cy={110} rx={9} ry={5.5} fill={BLUSH} opacity="0.5" />
        {expression === "dirty" && (<g fill="#9C7248" opacity="0.7"><ellipse cx={92} cy={148} rx={11} ry={7} /><circle cx={146} cy={164} r={3.2} /></g>)}
        <MiniOutfit outfit={outfit} hatY={32} bowX={156} bowY={48} scarfY={128} />
        {bandaid && <Bandaid x={158} y={112} />}
        {expression === "sleeping" && (<g fill="#8FB8D8" fontWeight="bold"><text className="zzz" x={168} y={50} fontSize="17">z</text><text className="zzz zzz-2" x={178} y={42} fontSize="22">z</text></g>)}
      </g>
    );
  }
  if (coat.kind === "ferret") {
    return (
      <g className="pet-breathe">
        <path className="pet-tail pet-tail-dog" d="M 172 172 Q 204 168 206 140" fill="none" stroke={coat.marking2} strokeWidth="11" strokeLinecap="round" />
        {/* long low body */}
        <ellipse cx={120} cy={168} rx={66} ry={32} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={120} cy={176} rx={44} ry={20} fill={coat.belly} />
        <ellipse cx={82} cy={196} rx={12} ry={6.5} fill={coat.marking} /><ellipse cx={158} cy={196} rx={12} ry={6.5} fill={coat.marking} />
        <circle cx={76} cy={62} r={11} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" /><circle cx={76} cy={63} r={5.5} fill={coat.earInner} />
        <circle cx={164} cy={62} r={11} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="1.5" /><circle cx={164} cy={63} r={5.5} fill={coat.earInner} />
        <ellipse cx={120} cy={96} rx={52} ry={46} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        {/* sable mask */}
        <path d="M 82 88 Q 120 72 158 88 Q 156 108 138 112 Q 120 106 102 112 Q 84 108 82 88 Z" fill={coat.marking} opacity="0.88" />
        <ellipse cx={120} cy={108} rx={24} ry={16} fill={coat.belly} opacity="0.95" />
        {face}
        <ellipse cx={120} cy={105} rx={6.5} ry={4.8} fill="#3B2A20" />
        <Mouth expr={expression} kind="dog" />
        <ellipse cx={84} cy={114} rx={8} ry={5} fill={BLUSH} opacity="0.5" /><ellipse cx={156} cy={114} rx={8} ry={5} fill={BLUSH} opacity="0.5" />
        {expression === "dirty" && (<g fill="#9C7248" opacity="0.8"><ellipse cx={92} cy={156} rx={11} ry={7} /><circle cx={148} cy={140} r={3.2} /></g>)}
        <MiniOutfit outfit={outfit} hatY={36} bowX={158} bowY={54} scarfY={126} />
        {bandaid && <Bandaid x={156} y={114} rotate={-16} />}
        {expression === "sleeping" && (<g fill="#8FB8D8" fontWeight="bold"><text className="zzz" x={168} y={52} fontSize="17">z</text><text className="zzz zzz-2" x={178} y={44} fontSize="22">z</text></g>)}
      </g>
    );
  }
  if (coat.kind === "hedgehog") {
    const curled = expression === "sleeping";
    return (
      <g className="pet-breathe">
        {/* spiky back: a ring of soft spikes behind the face */}
        <g fill={coat.marking}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (Math.PI * (0.08 + (i / 13) * 0.84));
            const cx = 120 - Math.cos(a) * 52;
            const cy = 104 - Math.sin(a) * 52;
            return <path key={i} d={`M ${cx - 7} ${cy + 6} L ${cx} ${cy - 12} L ${cx + 7} ${cy + 6} Z`} transform={`rotate(${-Math.cos(a) * 40} ${cx} ${cy})`} />;
          })}
        </g>
        <ellipse cx={120} cy={160} rx={56} ry={42} fill={coat.marking2} opacity="0.92" />
        <ellipse cx={120} cy={168} rx={40} ry={30} fill={coat.belly} />
        <ellipse cx={96} cy={198} rx={11} ry={6} fill={coat.main} /><ellipse cx={144} cy={198} rx={11} ry={6} fill={coat.main} />
        <circle cx={86} cy={66} r={10} fill={coat.main} /><circle cx={86} cy={67} r={5} fill={coat.earInner} />
        <circle cx={154} cy={66} r={10} fill={coat.main} /><circle cx={154} cy={67} r={5} fill={coat.earInner} />
        <circle cx={120} cy={100} r={44} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        {curled ? (
          <g><circle cx={120} cy={108} r={30} fill={coat.marking2} /><path d="M 100 100 Q 120 88 140 100 M 98 114 Q 120 104 142 114" stroke={coat.marking} strokeWidth="4" fill="none" strokeLinecap="round" /><text x={150} y={66} fontSize="17" fill="#8FB8D8" fontWeight="bold" className="zzz">z</text></g>
        ) : (
          <>
            {face}
            <path d="M 115 104 Q 120 101 125 104 Q 120 109 115 104 Z" fill="#8A4B3A" />
            <Mouth expr={expression} kind="rabbit" />
            <ellipse cx={86} cy={110} rx={9} ry={5.5} fill={BLUSH} opacity="0.6" /><ellipse cx={154} cy={110} rx={9} ry={5.5} fill={BLUSH} opacity="0.6" />
          </>
        )}
        {expression === "dirty" && (<g fill="#9C7248" opacity="0.75"><ellipse cx={94} cy={152} rx={10} ry={6} /><circle cx={142} cy={168} r={3} /></g>)}
        <MiniOutfit outfit={outfit} hatY={38} bowX={152} bowY={56} scarfY={130} />
        {bandaid && <Bandaid x={152} y={112} rotate={-16} />}
      </g>
    );
  }
  if (coat.kind === "turtle") {
    return (
      <g className="pet-breathe">
        <ellipse cx={84} cy={196} rx={13} ry={7} fill={coat.main} /><ellipse cx={156} cy={196} rx={13} ry={7} fill={coat.main} />
        {/* shell dome */}
        <path d="M 62 182 Q 62 118 120 116 Q 178 118 178 182 Q 120 196 62 182 Z" fill={coat.marking} stroke="rgba(90,60,40,0.15)" strokeWidth="2" />
        <path d="M 84 176 Q 86 136 120 134 Q 154 136 156 176 Q 120 186 84 176 Z" fill={coat.marking2} opacity="0.75" />
        <path d="M 102 172 Q 104 148 120 146 Q 136 148 138 172" fill="none" stroke={coat.marking} strokeWidth="3" opacity="0.6" />
        <ellipse cx={120} cy={184} rx={48} ry={10} fill={coat.belly} />
        <circle cx={82} cy={64} r={8} fill={coat.main} opacity="0" />
        <circle cx={120} cy={88} r={40} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
        <ellipse cx={102} cy={62} rx={13} ry={8} fill="#FFF" opacity="0.22" transform="rotate(-16 102 62)" />
        {face}
        <path d="M 116 103 Q 120 100.5 124 103 Q 120 107 116 103 Z" fill="#5F8F4E" />
        <path d="M 110 114 Q 120 119 130 114" stroke="#4A3428" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx={88} cy={106} rx={8.5} ry={5} fill={BLUSH} opacity="0.5" /><ellipse cx={152} cy={106} rx={8.5} ry={5} fill={BLUSH} opacity="0.5" />
        {expression === "dirty" && (<g fill="#9C7248" opacity="0.7"><ellipse cx={96} cy={150} rx={11} ry={7} /><circle cx={140} cy={160} r={3.2} /></g>)}
        <MiniOutfit outfit={outfit} hatY={40} bowX={150} bowY={58} scarfY={118} />
        {bandaid && <Bandaid x={150} y={108} rotate={-16} />}
        {expression === "sleeping" && (<g fill="#8FB8D8" fontWeight="bold"><text className="zzz" x={158} y={48} fontSize="17">z</text><text className="zzz zzz-2" x={168} y={40} fontSize="22">z</text></g>)}
      </g>
    );
  }
  // goldfish: always inside its round bowl — the bowl IS its room.
  return (
    <g className="pet-breathe">
      <path d="M 44 92 Q 40 176 84 198 L 156 198 Q 200 176 196 92 Z" fill="rgba(168,216,234,0.30)" stroke="#7FB6CC" strokeWidth="3" />
      <ellipse cx={120} cy={92} rx={76} ry={10} fill="rgba(168,216,234,0.55)" stroke="#7FB6CC" strokeWidth="2" />
      <path d="M 60 190 Q 80 160 70 140 M 178 188 Q 164 162 176 138" stroke="#5FA860" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
      <rect x={96} y={176} width={48} height={16} rx={4} fill="#C9A87C" opacity="0.85" />
      {/* tail + body */}
      <path className="pet-tail pet-tail-dog" d="M 152 138 Q 178 124 176 146 Q 178 168 152 156 Q 162 147 152 138 Z" fill={coat.marking} opacity="0.9" />
      <ellipse cx={118} cy={147} rx={40} ry={27} fill={coat.main} stroke="rgba(90,60,40,0.10)" strokeWidth="2" />
      <ellipse cx={108} cy={154} rx={24} ry={17} fill={coat.belly} opacity="0.85" />
      <path d="M 112 124 Q 122 112 134 122 Q 124 128 112 124 Z" fill={coat.marking} />
      <path d="M 106 160 Q 118 170 130 162" stroke={coat.marking} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
      {/* face: side-facing goldfish eyes + bubble mouth */}
      <circle cx={92} cy={140} r={9} fill="#FFF" opacity="0.95" />
      <circle cx={92} cy={140} r={expression === "surprised" ? 6 : 4.6} fill="#3B2A20" />
      <circle cx={90.4} cy={138.2} r={1.7} fill="#FFF" />
      <ellipse cx={84} cy={152} rx={4.2} ry={5.2} fill="#D9531E" />
      <circle cx={70} cy={126} r={3.2} fill="none" stroke="#A8D8EA" strokeWidth="1.8" />
      <circle cx={62} cy={112} r={2.4} fill="none" stroke="#A8D8EA" strokeWidth="1.6" />
      <circle cx={76} cy={104} r={1.8} fill="none" stroke="#A8D8EA" strokeWidth="1.4" />
      {expression === "sleeping" && (<g fill="#8FB8D8" fontWeight="bold"><text className="zzz" x={160} y={70} fontSize="15">z</text><text className="zzz zzz-2" x={170} y={62} fontSize="19">z</text></g>)}
      {expression === "love" && (<g fill="#F2708A"><path className="heart-float" d="M 62 58 C 56 48 44 52 44 62 C 44 71 54 76 62 84 C 70 76 80 71 80 62 C 80 52 68 48 62 58 Z" transform="scale(0.42) translate(40 30)" /></g>)}
    </g>
  );
}

/** The hamster's running wheel — part of a hamster's home the way a
 *  litter tray is part of a cat's. `spinning` plays while the wheel
 *  behaviour runs; the rest of the time it waits, perfectly still. */
export function HamsterWheel({ spinning = false }: { spinning?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path d="M 50 62 L 34 96 M 50 62 L 66 96" stroke="#A9805A" strokeWidth="4" strokeLinecap="round" />
      <path d="M 26 96 L 74 96" stroke="#A9805A" strokeWidth="4" strokeLinecap="round" />
      <g className={spinning ? "wheel-spin" : undefined} style={{ transformBox: "fill-box" }}>
        <circle cx={50} cy={52} r={40} fill="none" stroke="#F2708A" strokeWidth="6" />
        <circle cx={50} cy={52} r={31} fill="none" stroke="#F9C6D3" strokeWidth="3" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <line key={a} x1={50} y1={52} x2={50 + 38 * Math.cos((a * Math.PI) / 180)} y2={52 + 38 * Math.sin((a * Math.PI) / 180)} stroke="#F9C6D3" strokeWidth="3" />
        ))}
        <circle cx={50} cy={52} r={6.5} fill="#F5B942" stroke="#D99A26" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** Small furniture illustrations for the room scene. */
export function FurnitureArt({ id, night = false }: { id: string; night?: boolean }) {
  switch (id) {
    case "bed-cloud":
      return (
        <svg viewBox="0 0 120 70" className="h-full w-full" aria-hidden="true">
          <path d="M 18 56 Q 6 56 8 44 Q 9 34 20 34 Q 22 20 38 20 Q 46 8 62 12 Q 76 4 88 14 Q 104 12 106 28 Q 116 32 112 44 Q 110 56 98 56 Z" fill="#FFF" stroke="#EBD9C8" strokeWidth="2.5" />
          <path d="M 30 50 Q 60 40 92 50" stroke="#F6D9E0" strokeWidth="5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "cushion":
      return (
        <svg viewBox="0 0 120 60" className="h-full w-full" aria-hidden="true">
          <ellipse cx={60} cy={38} rx={52} ry={18} fill="#F9C6D3" stroke="#EBA4B8" strokeWidth="2.5" />
          <ellipse cx={60} cy={32} rx={40} ry={12} fill="#FBDCE6" />
        </svg>
      );
    case "bowl-rainbow":
      return (
        <svg viewBox="0 0 100 60" className="h-full w-full" aria-hidden="true">
          <path d="M 12 22 L 88 22 Q 84 48 50 50 Q 16 48 12 22 Z" fill="#FFF" stroke="#E5CDB4" strokeWidth="2.5" />
          <path d="M 16 32 Q 50 40 84 32" stroke="#F2708A" strokeWidth="5" fill="none" />
          <path d="M 20 40 Q 50 47 80 40" stroke="#F5B942" strokeWidth="5" fill="none" />
          <ellipse cx={50} cy={21} rx={38} ry={6} fill="#C98A5A" />
          <circle cx={38} cy={20} r={4} fill="#A9744F" /><circle cx={54} cy={19} r={4} fill="#A9744F" /><circle cx={66} cy={21} r={4} fill="#A9744F" />
        </svg>
      );
    case "toybox":
      return (
        <svg viewBox="0 0 110 80" className="h-full w-full" aria-hidden="true">
          <circle cx={34} cy={20} r={12} fill="#F2708A" />
          <path d="M 24 12 Q 34 20 44 12" stroke="#FFF" strokeWidth="3.5" fill="none" />
          <path d="M 62 8 L 68 20 L 80 20 L 70 27 L 74 39 L 62 31 L 51 39 L 55 27 L 45 20 L 58 20 Z" fill="#F5B942" />
          <path d="M 10 34 L 100 34 L 94 74 L 16 74 Z" fill="#A8D8EA" stroke="#7FB6CC" strokeWidth="2.5" />
          <rect x={6} y={28} width={98} height={10} rx={5} fill="#7FB6CC" />
        </svg>
      );
    case "plant":
      return (
        <svg viewBox="0 0 80 90" className="h-full w-full" aria-hidden="true">
          <path d="M 40 44 Q 38 26 30 18 M 40 44 Q 42 24 52 14" stroke="#6FA287" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <g fill="#F78BA0">
            {[30, 52].map((cx, i) => (
              <g key={cx} transform={`translate(${cx} ${i === 0 ? 14 : 10})`}>
                <circle cx={-6} cy={0} r={5} /><circle cx={6} cy={0} r={5} /><circle cx={0} cy={-6} r={5} /><circle cx={0} cy={6} r={5} />
                <circle cx={0} cy={0} r={3.5} fill="#FFE066" />
              </g>
            ))}
          </g>
          <path d="M 22 48 L 58 48 L 54 82 L 26 82 Z" fill="#E8975A" stroke="#CE7C40" strokeWidth="2.5" />
          <rect x={19} y={42} width={42} height={9} rx={4} fill="#CE7C40" />
        </svg>
      );
    case "lamp-star":
      return (
        <svg viewBox="0 0 80 100" className="h-full w-full" aria-hidden="true">
          {night && <circle cx={40} cy={30} r={26} fill="#FFE066" opacity="0.22" />}
          <path d="M 40 8 L 46 22 L 61 22 L 49 31 L 53 46 L 40 37 L 27 46 L 31 31 L 19 22 L 34 22 Z"
            fill={night ? "#FFE066" : "#F5D67B"} stroke="#D9A92C" strokeWidth="2" />
          <rect x={37} y={46} width={6} height={34} rx={3} fill="#B08968" />
          <ellipse cx={40} cy={84} rx={18} ry={5} fill="#B08968" />
        </svg>
      );
    case "bookshelf":
      return (
        <svg viewBox="0 0 100 112" className="h-full w-full" aria-hidden="true">
          <rect x={6} y={4} width={88} height={104} rx={5} fill="#A9744F" />
          <rect x={13} y={11} width={74} height={40} rx={2} fill="#8A5A38" />
          <rect x={13} y={58} width={74} height={43} rx={2} fill="#8A5A38" />
          <g>
            <rect x={17} y={24} width={9} height={27} rx={1.5} fill="#F2708A" />
            <rect x={28} y={20} width={8} height={31} rx={1.5} fill="#5B8DEF" />
            <rect x={38} y={26} width={9} height={25} rx={1.5} fill="#F5B942" />
            <rect x={49} y={22} width={8} height={29} rx={1.5} fill="#8FBF9F" transform="rotate(7 53 51)" />
            <rect x={62} y={25} width={10} height={26} rx={1.5} fill="#B48EDB" />
            <rect x={74} y={23} width={9} height={28} rx={1.5} fill="#7FB6CC" />
          </g>
          <g>
            <rect x={17} y={72} width={10} height={29} rx={1.5} fill="#E8975A" />
            <rect x={29} y={76} width={8} height={25} rx={1.5} fill="#F78BA0" />
            <rect x={39} y={70} width={9} height={31} rx={1.5} fill="#6FC3DF" />
            <path d="M 66 74 l 2 4.4 4.4 2 -4.4 2 -2 4.4 -2 -4.4 -4.4 -2 4.4 -2 Z" fill="#FFE066" />
            <rect x={58} y={90} width={24} height={7} rx={3.5} fill="#F2D38A" />
            <rect x={60} y={84} width={20} height={7} rx={3.5} fill="#F2708A" />
          </g>
          <rect x={13} y={51} width={74} height={5} fill="#A9744F" />
        </svg>
      );
    case "pot-sunflower":
      return (
        <svg viewBox="0 0 80 96" className="h-full w-full" aria-hidden="true">
          <path d="M 40 78 L 40 44" stroke="#5FA860" strokeWidth="4" strokeLinecap="round" />
          <path d="M 40 62 Q 28 60 24 50 Q 34 48 40 56 Z" fill="#7FBF7F" />
          <g transform="translate(40 30)">
            <g fill="#FFC93D">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                <ellipse key={a} cx={0} cy={-13} rx={4.6} ry={8.5} transform={`rotate(${a})`} />
              ))}
            </g>
            <circle cx={0} cy={0} r={9.5} fill="#8A5A2B" />
            <g fill="#6E4520">
              <circle cx={-3.4} cy={-2.6} r={1.4} /><circle cx={3.2} cy={-3.4} r={1.4} />
              <circle cx={0} cy={1.2} r={1.4} /><circle cx={-3.8} cy={3.6} r={1.4} />
              <circle cx={4} cy={3} r={1.4} />
            </g>
          </g>
          <path d="M 24 76 L 56 76 L 52 94 L 28 94 Z" fill="#E8975A" stroke="#CE7C40" strokeWidth="2.5" />
          <rect x={21} y={70} width={38} height={8} rx={4} fill="#CE7C40" />
        </svg>
      );
    case "rug-round":
      return (
        <svg viewBox="0 0 120 52" className="h-full w-full" aria-hidden="true">
          <ellipse cx={60} cy={27} rx={57} ry={23} fill="#F6C6CF" />
          <ellipse cx={60} cy={26} rx={46} ry={17.5} fill="#FBDCE6" />
          <ellipse cx={60} cy={25} rx={33} ry={12} fill="#FDF0E9" />
          <ellipse cx={60} cy={24.5} rx={19} ry={7} fill="#F9C6D3" />
          <g fill="#F2708A" opacity="0.75">
            <circle cx={30} cy={22} r={1.8} /><circle cx={90} cy={22} r={1.8} />
            <circle cx={44} cy={31} r={1.8} /><circle cx={76} cy={31} r={1.8} />
          </g>
        </svg>
      );
    case "swing-wood":
      return (
        <svg viewBox="0 0 100 108" className="h-full w-full" aria-hidden="true">
          <path d="M 22 0 L 26 82 M 78 0 L 74 82" stroke="#A9805A" strokeWidth="3" strokeLinecap="round" />
          <circle cx={22} cy={3} r={3.4} fill="#8A6A4E" />
          <circle cx={78} cy={3} r={3.4} fill="#8A6A4E" />
          <path d="M 50 6 l 1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8 -4 -4 -1.8 4 -1.8 Z" fill="#FFE066" />
          <rect x={14} y={82} width={72} height={10} rx={4.5} fill="#C89B72" stroke="#A9805A" strokeWidth="2" />
          <path d="M 20 86.5 L 80 86.5" stroke="#A9805A" strokeWidth="1.6" opacity="0.6" />
          <path d="M 30 82 Q 50 74 70 82 L 68 88 Q 50 82 32 88 Z" fill="#F9C6D3" />
        </svg>
      );
    case "lamp-star-mini":
      return (
        <svg viewBox="0 0 70 84" className="h-full w-full" aria-hidden="true">
          {night && <circle cx={35} cy={26} r={22} fill="#FFE066" opacity="0.25" />}
          <path d="M 35 6 L 40 18 L 53 18 L 42.5 25.5 L 46.5 38 L 35 30.5 L 23.5 38 L 27.5 25.5 L 17 18 L 30 18 Z"
            fill={night ? "#FFE066" : "#F5D67B"} stroke="#D9A92C" strokeWidth="2" strokeLinejoin="round" />
          <rect x={32.5} y={38} width={5} height={26} rx={2.5} fill="#B08968" />
          <ellipse cx={35} cy={68} rx={15} ry={4.5} fill="#B08968" />
          <circle cx={35} cy={64} r={2.2} fill="#D9A92C" />
        </svg>
      );
    case "fishtank":
      return (
        <svg viewBox="0 0 110 88" className="h-full w-full" aria-hidden="true">
          <rect x={30} y={74} width={7} height={10} fill="#8A6A4E" />
          <rect x={73} y={74} width={7} height={10} fill="#8A6A4E" />
          <rect x={20} y={70} width={70} height={6} rx={3} fill="#A9744F" />
          <rect x={10} y={8} width={90} height={64} rx={10} fill="#DFF3FA" stroke="#9CC8DC" strokeWidth="2.5" />
          <path d="M 12 24 Q 32 18 55 23 Q 78 28 98 22 L 98 62 Q 98 70 90 70 L 20 70 Q 12 70 12 62 Z" fill="#A8D8EA" opacity="0.75" />
          <g fill="#C98A5A">
            <circle cx={24} cy={66} r={2.4} /><circle cx={38} cy={67.5} r={2} /><circle cx={56} cy={66} r={2.4} />
            <circle cx={74} cy={67.5} r={2} /><circle cx={88} cy={66} r={2.4} />
          </g>
          <path d="M 82 70 Q 80 54 86 46 M 88 70 Q 90 58 84 50" stroke="#5FA860" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g>
            <path d="M 22 44 Q 30 36 38 44 Q 30 51 22 44 Z" fill="#F28C4B" />
            <path d="M 38 44 L 45 38 L 45 50 Z" fill="#E87A35" />
            <circle cx={27} cy={42.5} r={1.6} fill="#4A3428" />
          </g>
          <g>
            <path d="M 74 54 Q 67 48 61 54 Q 67 59 74 54 Z" fill="#F78BA0" />
            <path d="M 61 54 L 55 49 L 55 59 Z" fill="#E86A88" />
            <circle cx={70} cy={52.8} r={1.3} fill="#4A3428" />
          </g>
          <g fill="#FFF" opacity="0.8">
            <circle cx={48} cy={34} r={2} /><circle cx={52} cy={27} r={1.5} />
            <circle cx={30} cy={30} r={1.4} /><circle cx={66} cy={38} r={1.7} />
          </g>
          <path d="M 14 14 Q 30 10 46 13" stroke="#FFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case "cat-tree":
      return (
        <svg viewBox="0 0 120 150" className="h-full w-full" aria-hidden="true">
          {/* dangling pompom toy */}
          <path d="M 96 44 Q 100 58 97 68" stroke="#B08968" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx={97} cy={73} r={6} fill="#F2708A" />
          <path d="M 93 69 Q 97 73 101 69" stroke="#FFF" strokeWidth="1.8" fill="none" />
          {/* posts (sisal-wrapped) */}
          <rect x={26} y={86} width={11} height={52} rx={4} fill="#D9B98F" />
          <path d="M 26 96 L 37 92 M 26 108 L 37 104 M 26 120 L 37 116 M 26 132 L 37 128" stroke="#BFA173" strokeWidth="2" />
          <rect x={82} y={44} width={11} height={94} rx={4} fill="#D9B98F" />
          <path d="M 82 58 L 93 54 M 82 72 L 93 68 M 82 86 L 93 82 M 82 100 L 93 96 M 82 114 L 93 110 M 82 128 L 93 124" stroke="#BFA173" strokeWidth="2" />
          {/* middle platform + hammock */}
          <rect x={16} y={80} width={62} height={9} rx={4.5} fill="#A8C3A0" stroke="#87A87E" strokeWidth="2" />
          <path d="M 24 89 Q 47 108 70 89 Q 47 99 24 89 Z" fill="#F9C6D3" stroke="#EBA4B8" strokeWidth="2" />
          {/* top lookout perch with rim + cushion */}
          <path d="M 62 40 L 112 40 L 108 24 Q 87 16 66 24 Z" fill="#A8C3A0" stroke="#87A87E" strokeWidth="2" />
          <ellipse cx={87} cy={25} rx={19} ry={6} fill="#FBDCE6" />
          <path d="M 74 21 Q 87 16 100 21" stroke="#F2708A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {/* base */}
          <rect x={10} y={136} width={100} height={10} rx={5} fill="#C89B72" stroke="#A9805A" strokeWidth="2" />
          <path d="M 50 141 l 1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#FFE066" />
        </svg>
      );
    case "star-house":
      return (
        <svg viewBox="0 0 130 120" className="h-full w-full" aria-hidden="true">
          {/* chimney */}
          <rect x={92} y={14} width={12} height={22} rx={2} fill="#8A6A9E" />
          <rect x={89} y={11} width={18} height={7} rx={3} fill="#6E5484" />
          {/* roof: a little piece of night sky */}
          <path d="M 8 52 L 65 8 L 122 52 L 112 52 L 65 18 L 18 52 Z" fill="#3D4A7A" stroke="#2C3760" strokeWidth="2.5" strokeLinejoin="round" />
          <g fill="#FFE066">
            <path d="M 44 30 l 1.5 3.4 3.4 1.5 -3.4 1.5 -1.5 3.4 -1.5 -3.4 -3.4 -1.5 3.4 -1.5 Z" />
            <path d="M 84 24 l 1.2 2.7 2.7 1.2 -2.7 1.2 -1.2 2.7 -1.2 -2.7 -2.7 -1.2 2.7 -1.2 Z" />
            <circle cx={62} cy={38} r={1.7} /><circle cx={100} cy={38} r={1.5} /><circle cx={30} cy={42} r={1.5} />
          </g>
          <path d="M 68 14 a 6 6 0 1 0 4 10.6 a 7.4 7.4 0 1 1 -4 -10.6 Z" fill="#FFF3C4" />
          {/* walls */}
          <path d="M 20 52 L 110 52 L 110 110 L 20 110 Z" fill="#FFF6EA" stroke="#EBD9C8" strokeWidth="2.5" />
          {/* arched door with warm light */}
          <path d="M 52 110 L 52 78 Q 52 64 65 64 Q 78 64 78 78 L 78 110 Z" fill={night ? "#FFC46B" : "#C98A5A"} stroke="#A9744F" strokeWidth="2.5" />
          <circle cx={73} cy={90} r={2.4} fill="#8A5A38" />
          {/* round window */}
          <circle cx={94} cy={76} r={9} fill={night ? "#FFE9A8" : "#BEE3F2"} stroke="#A9744F" strokeWidth="2.5" />
          <path d="M 94 67 L 94 85 M 85 76 L 103 76" stroke="#A9744F" strokeWidth="1.8" />
          <circle cx={36} cy={76} r={9} fill={night ? "#FFE9A8" : "#BEE3F2"} stroke="#A9744F" strokeWidth="2.5" />
          <path d="M 36 67 L 36 85 M 27 76 L 45 76" stroke="#A9744F" strokeWidth="1.8" />
          {/* doorstep + ground stars */}
          <rect x={46} y={110} width={38} height={6} rx={3} fill="#D9B98F" />
          <path d="M 14 112 l 1.3 2.9 2.9 1.3 -2.9 1.3 -1.3 2.9 -1.3 -2.9 -2.9 -1.3 2.9 -1.3 Z" fill="#F5B942" />
          <path d="M 116 112 l 1.3 2.9 2.9 1.3 -2.9 1.3 -1.3 2.9 -1.3 -2.9 -2.9 -1.3 2.9 -1.3 Z" fill="#F5B942" />
        </svg>
      );
    default:
      return null;
  }
}
