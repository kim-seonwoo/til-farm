import { t } from "@/lib/i18n"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { linkButton } from "@/lib/link-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CheerButton, WeekDots } from "@/components/bits"
import { Sheep } from "@/components/sheep"
import type { Sheep as SheepT } from "@/lib/data"
import { sheepName } from "@/lib/sheep"
import { weekLabel } from "@/lib/week"

const BACK = 58 // 뒤 울타리가 차지하는 높이
const FRONT = 34 // 앞 울타리에 발이 살짝 가려지는 높이

function Fence({ id, className }: { id: string; className: string }) {
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 h-14 w-full ${className}`}
    >
      <defs>
        <pattern id={id} width="92" height="56" patternUnits="userSpaceOnUse">
          <rect y="17" width="92" height="8" fill="#d9bd94" />
          <rect y="24" width="92" height="2" fill="#b99a6e" />
          <rect y="35" width="92" height="8" fill="#d9bd94" />
          <rect y="42" width="92" height="2" fill="#b99a6e" />
          <rect x="39" y="5" width="14" height="51" rx="5" fill="#e6cea9" />
          <path d="M49 6v50h4V10a5 5 0 0 0-4-4Z" fill="#c9aa7e" />
          <circle cx="45" cy="21" r="1.6" fill="#a98a5f" />
          <circle cx="45" cy="39" r="1.6" fill="#a98a5f" />
        </pattern>
      </defs>
      <rect width="100%" height="56" fill={`url(#${id})`} />
    </svg>
  )
}

type Walker = {
  x: number
  y: number
  tx: number
  ty: number
  wait: number
  right: boolean
}
const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** 울타리 안에서 양들이 돌아다니는 목장. 위치는 화면 연출일 뿐 저장하지 않는다. */
export function Pasture({ herd }: { herd: SheepT[] }) {
  const field = useRef<HTMLUListElement>(null)
  const [pick, setPick] = useState<SheepT | null>(null)
  const n = herd.length
  const size = n > 30 ? 72 : n > 14 ? 88 : 108
  const height = 340 + Math.min(260, Math.max(0, n - 8) * 9)

  useEffect(() => {
    const el = field.current
    if (!el) return
    const items = [...el.children] as HTMLLIElement[]
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let w = el.clientWidth
    const top = BACK - size * 0.45
    const bottom = height - FRONT - size
    const all: Walker[] = []
    // 여러 후보 중 다른 양의 목적지와 가장 먼 곳을 골라 겹침을 줄인다
    const spot = (self?: Walker) => {
      let best = { x: 0, y: top, d: -1 }
      for (let i = 0; i < 10; i++) {
        let x = rand(8, Math.max(9, w - size - 8))
        let y = rand(top, bottom)
        if (self) {
          // 멀리 뛰지 않고 가까운 곳으로 살짝씩 움직인다
          const angle = rand(0, Math.PI * 2)
          const far = rand(60, 190)
          x = self.x + Math.cos(angle) * far
          y = self.y + Math.sin(angle) * far * 0.6
          x = Math.min(Math.max(8, w - size - 8), Math.max(8, x))
          y = Math.min(bottom, Math.max(top, y))
        }
        let d = Infinity
        for (const o of all)
          if (o !== self)
            d = Math.min(d, Math.hypot(o.tx - x, (o.ty - y) * 1.6))
        if (d > best.d) best = { x, y, d }
      }
      return best
    }
    for (let i = 0; i < items.length; i++) {
      const { x, y } = spot()
      all.push({
        x,
        y,
        tx: x,
        ty: y,
        wait: rand(0, 5),
        right: Math.random() < 0.5,
      })
    }
    const draw = (i: number, walking: boolean) => {
      const s = all[i]
      const depth = 0.8 + 0.2 * ((s.y - top) / Math.max(1, bottom - top))
      items[i].style.transform =
        `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) scale(${depth.toFixed(3)})`
      items[i].style.zIndex = String(Math.round(s.y - top) + 1)
      items[i].dataset.right = String(s.right)
      items[i].dataset.walking = String(walking)
    }
    all.forEach((_, i) => draw(i, false))

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!still.matches)
        all.forEach((s, i) => {
          // 가리키거나 키보드로 고른 양은 멈춰서 누르기 쉽게 한다
          if (items[i].matches(":hover, :focus-within")) return draw(i, false)
          if (s.wait > 0) {
            s.wait -= dt
            if (s.wait <= 0) {
              const next = spot(s)
              s.tx = next.x
              s.ty = next.y
              s.right = s.tx > s.x
            }
            return draw(i, false)
          }
          const dx = s.tx - s.x
          const dy = s.ty - s.y
          const d = Math.hypot(dx, dy)
          const step = 24 * dt
          if (d <= step) {
            s.wait = rand(2.5, 9)
            return draw(i, false)
          }
          s.x += (dx / d) * step
          s.y += (dy / d) * step
          draw(i, true)
        })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const ro = new ResizeObserver(() => {
      w = el.clientWidth
      const max = Math.max(8, w - size - 8)
      all.forEach((s, i) => {
        s.x = Math.min(s.x, max)
        s.tx = Math.min(s.tx, max)
        draw(i, false)
      })
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [n, size, height])

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-pasture"
      style={{ height }}
    >
      <Fence id="fence-back" className="top-3" />
      <ul
        ref={field}
        className="absolute inset-0 isolate"
        aria-label={t("목장의 양")}
      >
        {herd.map((s) => (
          <li
            key={s.id}
            className="grazer absolute top-0 left-0 origin-bottom"
            style={{ width: size, height: size }}
          >
            <button
              className="flex size-full items-end justify-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
              aria-label={`${weekLabel(s.week)}, ${sheepName(s.stage, s.week)}`}
              onClick={() => setPick(s)}
            >
              <span className="grazer-turn block">
                <Sheep
                  stage={s.stage}
                  week={s.week}
                  uid={s.uid}
                  wil={s.wil}
                  size={size}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Fence id="fence-front" className="-bottom-2" />
      <Dialog open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
        <DialogContent>
          {pick && (
            <>
              <div className="mx-auto pt-4">
                <Sheep
                  stage={pick.stage}
                  week={pick.week}
                  uid={pick.uid}
                  wil={pick.wil}
                  size={190}
                />
              </div>
              <DialogHeader className="text-center">
                <DialogTitle className="text-lg">
                  {sheepName(pick.stage, pick.week)}
                </DialogTitle>
                <DialogDescription>
                  {t("{0} · {1}단계", weekLabel(pick.week), pick.stage)}
                </DialogDescription>
              </DialogHeader>
              <WeekDots
                week={pick.week}
                days={pick.days}
                className="justify-center"
              />
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <CheerButton
                  key={pick.id}
                  kind="sheep"
                  id={pick.id}
                  owner={pick.uid}
                  count={pick.cheers}
                />
                {pick.wil && (
                  <Link
                    to={`/wil/${pick.id}`}
                    className={linkButton({ variant: "outline", size: "lg" })}
                  >
                    {t("이 주의 WIL")}
                  </Link>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
