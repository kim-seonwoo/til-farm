import { t } from "@/lib/i18n"
import { useState } from "react"
import { Link } from "react-router"
import { MessageCircle } from "lucide-react"
import type { QueryDocumentSnapshot } from "firebase/firestore"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Hay, Status } from "@/components/bits"
import { Sheep } from "@/components/sheep"
import { useLoad } from "@/lib/use-load"
import {
  getSheep,
  type Page,
  type Sheep as SheepT,
  type Til,
  type Wil,
} from "@/lib/data"
import { dayName, shortDate, weekLabel } from "@/lib/week"

const plain = (md: string) =>
  md
    .replace(/[#>*_`~]|\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
const Private = () => (
  <span className="rounded border px-1.5 py-0.5 text-xs text-muted-foreground">
    {t("비공개")}
  </span>
)

export function TilRow({
  til,
  showName = true,
}: {
  til: Til
  showName?: boolean
}) {
  return (
    <li>
      <Link
        to={`/til/${til.id}`}
        className="grid grid-cols-[5.75rem_1fr] gap-4 rounded-lg px-3 py-4 hover:bg-muted"
      >
        <span className="pt-0.5 text-sm text-muted-foreground">
          {shortDate(til.date)} {dayName(til.date)}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <strong className="truncate font-semibold">{til.title}</strong>
            {til.visibility === "private" && <Private />}
          </span>
          <span className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
            {plain(til.body)}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
            {showName && <span className="text-foreground">{til.name}</span>}
            {til.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
            {til.cheers > 0 && (
              <span className="inline-flex items-center gap-1">
                <Hay className="size-3.5" />
                {til.cheers}
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  )
}

export function WilCard({ wil }: { wil: Wil }) {
  const { data: sheep } = useLoad<SheepT | null>(`sheep:${wil.id}`, () =>
    getSheep(wil.uid, wil.week)
  )
  return (
    <li className="h-full">
      <Link
        to={`/wil/${wil.id}`}
        className="flex h-full gap-4 rounded-xl border bg-card p-5 hover:border-ring"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm">
            <strong className="font-semibold">{wil.name}</strong>
            <span className="text-muted-foreground">{weekLabel(wil.week)}</span>
            {wil.visibility === "private" && <Private />}
          </span>
          <span className="mt-2 line-clamp-3 leading-relaxed">
            {plain(wil.learned)}
          </span>
          <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {wil.sites.length > 0 && (
              <span>{t("사이트 {0}", wil.sites.length)}</span>
            )}
            {wil.todos.length > 0 && (
              <span>{t("다음 할 일 {0}", wil.todos.length)}</span>
            )}
            <span className="inline-flex items-center gap-1">
              <Hay className="size-3.5" />
              {wil.cheers}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="size-3.5" />
              {wil.comments}
            </span>
          </span>
        </span>
        <span className="grid w-20 shrink-0 place-items-end justify-center self-end">
          {sheep && sheep.stage > 0 && (
            <Sheep
              stage={sheep.stage}
              week={sheep.week}
              uid={sheep.uid}
              wil={sheep.wil}
              size={80}
            />
          )}
        </span>
      </Link>
    </li>
  )
}

/** 첫 쪽을 읽고 "더 보기"로 이어 붙인다. */
export function Paged<T extends { id: string }>({
  id,
  load,
  row,
  empty,
  className,
}: {
  id: string
  load: (after?: QueryDocumentSnapshot | null) => Promise<Page<T>>
  row: (x: T) => React.ReactNode
  empty: string
  className?: string
}) {
  const { data, error, reload, setData } = useLoad(id, () => load())
  const [busy, setBusy] = useState(false)
  if (error) return <Status error onRetry={reload} />
  if (!data) return <Status />
  if (!data.items.length) return <Status>{empty}</Status>
  async function more() {
    setBusy(true)
    try {
      const p = await load(data!.next)
      setData((d) => ({ items: [...d.items, ...p.items], next: p.next }))
    } catch {
      toast.error(t("더 불러오지 못했어요."))
    }
    setBusy(false)
  }
  return (
    <>
      <ul className={className}>{data.items.map(row)}</ul>
      {data.next && (
        <div className="mt-4 text-center">
          <Button variant="outline" size="lg" disabled={busy} onClick={more}>
            {t("더 보기")}
          </Button>
        </div>
      )}
    </>
  )
}
