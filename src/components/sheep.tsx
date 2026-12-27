import { t } from "@/lib/i18n"
import type { CSSProperties } from "react"
import { cn } from "cn"
import anchors from "@/lib/sheep-anchors.json"
import { decoOf, rareOf, sheepName, type DECOS } from "@/lib/sheep"

type Deco = (typeof DECOS)[number]
const SCALE = [0.5, 0.5, 0.58, 0.66, 0.75, 0.84, 0.92, 1]

function DecoArt({ kind }: { kind: Deco }) {
  const shade = "oklch(0.3 0.05 40 / 0.16)"
  if (kind === "flower")
    return (
      <>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse
            key={r}
            cx="50"
            cy="27"
            rx="16"
            ry="20"
            fill="#f6efe2"
            stroke={shade}
            strokeWidth="2"
            transform={`rotate(${r} 50 50)`}
          />
        ))}
        <circle
          cx="50"
          cy="50"
          r="13"
          fill="#e2ac4e"
          stroke={shade}
          strokeWidth="2"
        />
      </>
    )
  if (kind === "bow")
    return (
      <g fill="#c9655a" stroke={shade} strokeWidth="2">
        <path d="M50 50C34 24 12 22 10 34c-2 11-2 22 0 32 2 12 24 10 40-16Z" />
        <path d="M50 50c16-26 38-28 40-16 2 11 2 22 0 32-2 12-24 10-40-16Z" />
        <rect x="40" y="38" width="20" height="24" rx="9" fill="#b65349" />
      </g>
    )
  if (kind === "leaf")
    return (
      <g fill="#7d9a5b" stroke={shade} strokeWidth="2">
        <path d="M50 72C22 70 10 46 14 24c24 0 40 18 36 48Z" />
        <path d="M50 72c28-2 40-26 36-48-24 0-40 18-36 48Z" fill="#8fac6a" />
      </g>
    )
  return (
    <g stroke={shade} strokeWidth="2">
      <path d="M50 40C40 14 66 8 78 16 76 32 64 40 50 40Z" fill="#7d9a5b" />
      <circle cx="36" cy="58" r="19" fill="#b8473f" />
      <circle cx="65" cy="62" r="17" fill="#c9594f" />
    </g>
  )
}

/** 움직이는 양 한 마리. size는 7단계일 때의 너비(px)이고 어린 양은 그만큼 작다. */
export function Sheep({
  stage,
  week,
  uid = "",
  wil = false,
  size = 120,
  fixed = false,
  lazy = false,
  className,
}: {
  stage: number
  week: string
  uid?: string
  wil?: boolean
  size?: number
  fixed?: boolean
  lazy?: boolean
  className?: string
}) {
  const n = Math.min(7, Math.max(1, stage))
  // 희귀 색 이미지가 아직 없으면 기본 7단계로 보여 준다
  const rare = `stage-7-${rareOf(week).id}`
  const key = (
    n === 7 && rare in anchors ? rare : `stage-${n}`
  ) as keyof typeof anchors
  const src = `/sheep/${key}`
  const seed =
    [...(uid + week)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11) %
    90
  const a = anchors[key]
  const w = a.gap * 1.25
  return (
    <div
      className={cn("sheep shrink-0", className)}
      role="img"
      aria-label={t(
        "{0}단계 {1}{2}",
        n,
        sheepName(n, week),
        wil ? t(", 장식을 달았음") : ""
      )}
      style={
        {
          width: fixed ? size : Math.round(size * SCALE[n]),
          "--d": `${-seed / 10}s`,
        } as CSSProperties
      }
    >
      <div className="sheep-shadow" />
      <div className="sheep-hop">
        <div className="sheep-breathe">
          <img
            loading={lazy ? "lazy" : undefined}
            src={`${src}.webp`}
            alt=""
            draggable={false}
          />
          <img
            loading={lazy ? "lazy" : undefined}
            src={`${src}-blink.webp`}
            alt=""
            draggable={false}
            className="sheep-blink"
          />
          {wil && (
            <svg
              viewBox="0 0 100 100"
              className="absolute"
              aria-hidden
              style={{
                width: `${w * 100}%`,
                left: `${(a.x + a.gap * 0.45 - w / 2) * 100}%`,
                top: `${(a.y - a.gap * 0.95 - w / 2) * 100}%`,
                transform: "rotate(12deg)",
                filter: "drop-shadow(0 1px 1px oklch(0.3 0.05 40 / 0.3))",
              }}
            >
              <DecoArt kind={decoOf({ uid, week })} />
            </svg>
          )}
        </div>
      </div>
    </div>
  )
}
