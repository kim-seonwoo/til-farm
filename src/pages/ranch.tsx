import { t } from "@/lib/i18n"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Status } from "@/components/bits"
import { Paged, TilRow, WilCard } from "@/components/post-list"
import { Pasture } from "@/components/pasture"
import { Sheep } from "@/components/sheep"
import { useAuth, useMe } from "@/lib/auth"
import { getProfile, getRanch, getUserTils, getUserWils } from "@/lib/data"
import { sheepName } from "@/lib/sheep"
import { useLoad } from "@/lib/use-load"
import {
  addDays,
  dayName,
  shortDate,
  streak,
  today,
  weekOf,
  yearMonth,
} from "@/lib/week"

function Rename() {
  const { me, rename } = useAuth()
  const [name, setName] = useState<string | null>(null)
  if (name === null)
    return (
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => setName(me!.name)}
      >
        {t("이름 바꾸기")}
      </Button>
    )
  return (
    <form
      className="flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        try {
          await rename(name.trim())
          setName(null)
          toast.success(
            t("이름을 바꿨어요. 이미 쓴 글에는 예전 이름이 남아요.")
          )
        } catch {
          toast.error(t("이름을 바꾸지 못했어요."))
        }
      }}
    >
      <Input
        className="h-9 w-40"
        aria-label={t("새 이름")}
        autoFocus
        maxLength={20}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Button size="lg" type="submit" disabled={!name.trim()}>
        {t("저장")}
      </Button>
    </form>
  )
}

function Calendar({ days }: { days: Set<string> }) {
  const now = today()
  const [month, setMonth] = useState(now.slice(0, 7))
  const first = `${month}-01`
  const start = weekOf(first)
  const nextFirst = addDays(first, 32).slice(0, 7) + "-01"
  const cells: string[] = []
  for (let d = start; d < nextFirst || cells.length % 7; d = addDays(d, 1))
    cells.push(d)
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{yearMonth(month)}</h2>
        <div>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label={t("이전 달")}
            onClick={() => setMonth(addDays(first, -1).slice(0, 7))}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label={t("다음 달")}
            disabled={month >= now.slice(0, 7)}
            onClick={() => setMonth(nextFirst.slice(0, 7))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
        {cells.slice(0, 7).map((d) => (
          <span key={d} className="py-1 text-muted-foreground">
            {dayName(d)}
          </span>
        ))}
        {cells.map((d) => (
          <span
            key={d}
            className={cn(
              "grid aspect-square place-items-center rounded-md tabular-nums",
              d.slice(0, 7) !== month && "invisible",
              days.has(d)
                ? "bg-primary font-semibold text-primary-foreground"
                : "bg-muted text-muted-foreground",
              d === now && "ring-2 ring-ring"
            )}
          >
            {+d.slice(8)}
            {days.has(d) && <span className="sr-only">{t("씀")}</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Ranch() {
  const { uid = "" } = useParams()
  const me = useMe()
  const own = uid === me.uid
  const [lined, setLined] = useState(false)
  const { data, error, reload } = useLoad(`ranch:${uid}`, () =>
    Promise.all([getProfile(uid), getRanch(uid)])
  )
  if (!data) return <Status error={error} onRetry={reload} />
  const [profile, all] = data
  if (!profile) return <Status>{t("없는 목장이에요.")}</Status>
  const herd = all.filter((s) => s.stage > 0)
  const days = new Set(herd.flatMap((s) => s.days))
  const run = streak(days)
  const stats = [
    [t("양"), t("{0}마리", herd.length)],
    [t("희귀 양"), t("{0}마리", herd.filter((s) => s.stage === 7).length)],
    [t("이어 쓰기"), t("{0}일째", run)],
  ]
  return (
    <div key={uid}>
      <div className="flex flex-wrap items-end justify-between gap-6 pt-6 pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("{0}의 목장", own ? me.name : profile)}
          </h1>
          {own && <Rename />}
        </div>
        <dl className="flex gap-8">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {herd.length > 0 && (
        <div className="mb-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => setLined((v) => !v)}
          >
            {lined ? t("목장에 풀어놓기") : t("주별로 줄 세우기")}
          </Button>
        </div>
      )}
      {herd.length > 0 && !lined ? (
        <Pasture herd={herd} />
      ) : (
        <div className="rounded-2xl bg-pasture p-5 sm:p-7">
          {herd.length ? (
            <ul className="flex flex-wrap items-end gap-x-5 gap-y-7">
              {herd.map((s) => {
                const body = (
                  <>
                    <Sheep
                      stage={s.stage}
                      week={s.week}
                      uid={s.uid}
                      wil={s.wil}
                      size={128}
                    />
                    <span className="text-center text-xs">
                      <span className="block font-medium">
                        {sheepName(s.stage, s.week)}
                      </span>
                      <span className="text-foreground/70">
                        {t("{0} 주", shortDate(s.week))}
                      </span>
                    </span>
                  </>
                )
                const cls =
                  "flex flex-col items-center gap-2 rounded-lg px-1 pt-1"
                return (
                  <li key={s.id}>
                    {s.wil ? (
                      <Link to={`/wil/${s.id}`} className={cls}>
                        {body}
                      </Link>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <Status>
              {t(
                "아직 양이 없어요.{0}",
                own && " " + t("첫 TIL을 쓰면 한 마리가 태어나요.")
              )}
            </Status>
          )}
        </div>
      )}
      <div className="mt-12 grid gap-10 md:grid-cols-[17rem_1fr]">
        <Calendar days={days} />
        <Tabs defaultValue="til">
          <TabsList className="h-10!">
            <TabsTrigger value="til" className="px-4">
              TIL
            </TabsTrigger>
            <TabsTrigger value="wil" className="px-4">
              WIL
            </TabsTrigger>
          </TabsList>
          <TabsContent value="til">
            <Paged
              id={`utils:${uid}`}
              load={(a) => getUserTils(uid, own, a)}
              row={(t) => <TilRow key={t.id} til={t} showName={false} />}
              empty={t("볼 수 있는 TIL이 없어요.")}
              className="-mx-3 divide-y"
            />
          </TabsContent>
          <TabsContent value="wil">
            <Paged
              id={`uwils:${uid}`}
              load={async () => ({
                items: await getUserWils(uid, own),
                next: null,
              })}
              row={(w) => <WilCard key={w.id} wil={w} />}
              empty={t("볼 수 있는 WIL이 없어요.")}
              className="mt-2 grid gap-4"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
