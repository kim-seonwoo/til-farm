import { PluginGuide } from "@/components/plugin-guide"
import { track } from "@/lib/analytics"
import { lang, t } from "@/lib/i18n"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { AnimatePresence, motion } from "motion/react"
import { X } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { linkButton } from "@/lib/link-button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Status } from "@/components/bits"
import { Sheep } from "@/components/sheep"
import { TilRow } from "@/components/post-list"
import {
  createTil,
  getSheep,
  getTil,
  getWeekTils,
  getWil,
  safeUrl,
  saveTodos,
  saveWil,
  updateTil,
  type Site,
  type Til,
  type Todo,
  type Visibility,
  type Wil,
} from "@/lib/data"
import { useMe } from "@/lib/auth"
import { mergeIncoming, parseIncoming } from "@/lib/incoming"
import { sheepName } from "@/lib/sheep"
import { useLoad } from "@/lib/use-load"
import {
  addDays,
  dayName,
  shortDate,
  today,
  weekDays,
  weekLabel,
  weekOf,
} from "@/lib/week"

/** 저장하기 전에 창을 닫으면 쓰던 글이 남도록 기기에 임시 저장한다. */
function useDraft<T>(key: string, initial: T, add?: (old: T) => T) {
  const [v, set] = useState<T>(() => {
    let old = initial
    try {
      const raw = localStorage.getItem(key)
      if (raw) old = { ...initial, ...JSON.parse(raw) }
    } catch {
      /* 읽지 못하면 저장된 글에서 시작한다 */
    }
    return add ? add(old) : old
  })
  const [dirty, setDirty] = useState(!!add)
  useEffect(() => {
    if (!dirty) return
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* 저장 공간이 없으면 임시 저장만 건너뛴다 */
    }
  }, [key, v, dirty])
  return {
    v,
    edit: (p: Partial<T>) => {
      setDirty(true)
      set((o) => ({ ...o, ...p }))
    },
    clear: () => {
      setDirty(false)
      localStorage.removeItem(key)
    },
  }
}
const failText = (e: unknown) =>
  (e as { code?: string }).code === "permission-denied"
    ? t("저장할 수 없어요. 날짜가 지났는지 확인하고 새로 고쳐 주세요.")
    : t("저장하지 못했어요. 쓰던 글은 이 기기에 남아 있어요.")

function PublicSwitch({
  value,
  onChange,
}: {
  value: Visibility
  onChange: (v: Visibility) => void
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <Switch
        checked={value === "public"}
        onCheckedChange={(c) => onChange(c ? "public" : "private")}
      />
      <span>
        {value === "public" ? t("모두에게 공개") : t("나만 보기")}
        <span className="block text-xs text-muted-foreground">
          {value === "public"
            ? t("로그인한 사람이 읽을 수 있어요")
            : t("글은 숨기고 양만 보여요")}
        </span>
      </span>
    </label>
  )
}

function Grown({
  from,
  to,
  week,
  uid,
  wil,
  onClose,
}: {
  from: number
  to: number
  week: string
  uid: string
  wil: boolean
  onClose: () => void
}) {
  const [stage, setStage] = useState(Math.max(from, 1))
  useEffect(() => {
    const t = setTimeout(() => setStage(to), 700)
    return () => clearTimeout(t)
  }, [to])
  const done = stage === to
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <div className="grid h-64 place-items-end justify-center rounded-xl bg-pasture pb-6">
          <AnimatePresence mode="popLayout" initial={from === 0}>
            <motion.div
              key={stage}
              initial={{ scale: 0.55, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.12, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 320, damping: 13 }}
              style={{ transformOrigin: "50% 100%" }}
            >
              <Sheep stage={stage} week={week} uid={uid} wil={wil} size={210} />
            </motion.div>
          </AnimatePresence>
        </div>
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl">
            {!done
              ? t("양이 꿈틀거려요")
              : from === 0
                ? t("새 양이 태어났어요")
                : t("{0}단계, {1}이 됐어요", to, sheepName(to, week))}
          </DialogTitle>
          <DialogDescription>
            {to === 7
              ? t("일주일을 모두 채웠어요. 이번 주의 희귀 양이에요.")
              : t("이번 주에 {0}일을 더 쓰면 희귀 양이 돼요.", 7 - to)}
          </DialogDescription>
        </DialogHeader>
        <Button size="lg" onClick={onClose}>
          {t("목장 보러 가기")}
        </Button>
      </DialogContent>
    </Dialog>
  )
}

function TilForm({
  date,
  til,
  stage,
  wil,
}: {
  date: string
  til: Til | null
  stage: number
  wil: boolean
}) {
  const me = useMe()
  const nav = useNavigate()
  const [incoming] = useState(() => parseIncoming(location.hash))
  const { v, edit, clear } = useDraft(
    `til:${me.uid}:${date}`,
    {
      title: til?.title ?? "",
      body: til?.body ?? "",
      tags: til?.tags.join(" ") ?? "",
      visibility: til?.visibility ?? ("public" as Visibility),
    },
    incoming ? (old) => mergeIncoming(old, incoming) : undefined
  )
  // 받은 초안은 임시 저장에 들어갔으니 주소에서 지운다
  useEffect(() => {
    if (incoming)
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search
      )
  }, [incoming])
  const [busy, setBusy] = useState(false)
  const [grown, setGrown] = useState<number | null>(null)
  const short = v.body.trim().length < 10
  async function save(e: FormEvent) {
    e.preventDefault()
    if (busy || short || !v.title.trim()) return
    setBusy(true)
    const tags = [
      ...new Set(
        v.tags
          .split(/[\s,#]+/)
          .filter(Boolean)
          .map((t) => t.slice(0, 20))
      ),
    ].slice(0, 5)
    const draft = {
      title: v.title.trim(),
      body: v.body.trim(),
      tags,
      visibility: v.visibility,
    }
    try {
      if (til) {
        await updateTil(til.id, draft)
        clear()
        toast.success(t("글을 고쳤어요"))
        nav(`/til/${til.id}`)
      } else {
        const n = await createTil(me, date, draft)
        track("til_create", { stage: n })
        clear()
        setGrown(n)
      }
    } catch (err) {
      toast.error(failText(err))
    }
    setBusy(false)
  }
  return (
    <form onSubmit={save} className="space-y-5">
      {incoming && (
        <p role="status" className="rounded-lg bg-accent px-4 py-3 text-sm">
          {t(
            "가져온 초안이에요. 아직 저장하지 않았어요. 회사 코드나 비밀값이 없는지 확인해 주세요."
          )}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="title">{t("제목")}</Label>
        <Input
          id="title"
          className="h-11 text-base"
          maxLength={80}
          required
          value={v.title}
          onChange={(e) => edit({ title: e.target.value })}
          placeholder={t("한 줄로 요약하면")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">{t("배운 것")}</Label>
        <Textarea
          id="body"
          className="min-h-64 text-base leading-relaxed"
          maxLength={10000}
          required
          value={v.body}
          onChange={(e) => edit({ body: e.target.value })}
          placeholder={t("무엇을 알게 됐고, 어디에 쓸 수 있나요?")}
          aria-describedby="body-help"
        />
        <p id="body-help" className="text-xs text-muted-foreground">
          {t("마크다운을 쓸 수 있어요. 10자 이상 적어 주세요.")}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="tags">{t("태그")}</Label>
        <Input
          id="tags"
          className="h-11 text-base"
          value={v.tags}
          onChange={(e) => edit({ tags: e.target.value })}
          placeholder={t("띄어쓰기로 나눠 5개까지")}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <PublicSwitch
          value={v.visibility}
          onChange={(visibility) => edit({ visibility })}
        />
        <Button
          type="submit"
          className="h-11 px-6 text-base"
          disabled={busy || short || !v.title.trim()}
        >
          {busy
            ? t("저장하는 중")
            : til
              ? t("고친 글 저장")
              : t("저장하고 양 키우기")}
        </Button>
      </div>
      {grown !== null && (
        <Grown
          from={stage}
          to={grown}
          week={weekOf(date)}
          uid={me.uid}
          wil={wil}
          onClose={() => nav("/")}
        />
      )}
    </form>
  )
}

function TilTab({ now }: { now: string }) {
  const me = useMe()
  const [params, setParams] = useSearchParams()
  const week = weekOf(now)
  const asked = params.get("date")
  const date =
    asked && weekDays(week).includes(asked) && asked <= now ? asked : now
  const { data, error, reload } = useLoad(`write:${me.uid}:${date}`, () =>
    Promise.all([getSheep(me.uid, week), getTil(`${me.uid}_${date}`)])
  )
  const days = data?.[0]?.days ?? []
  return (
    <>
      <div className="mb-4">
        <div role="group" aria-label={t("날짜")} className="flex gap-1.5">
          {weekDays(week).map((d) => (
            <button
              key={d}
              type="button"
              disabled={d > now}
              aria-pressed={d === date}
              onClick={() => setParams({ date: d }, { replace: true })}
              className={cn(
                "flex w-11 flex-col items-center gap-1 rounded-lg border py-2 text-xs disabled:opacity-35",
                d === date
                  ? "border-primary bg-accent font-semibold"
                  : "border-transparent hover:bg-muted"
              )}
            >
              {dayName(d)}
              <span
                className={cn(
                  "size-2 rounded-full",
                  days.includes(d) ? "bg-primary" : "border border-input"
                )}
              >
                <span className="sr-only">
                  {days.includes(d) ? t("씀") : t("안 씀")}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="mb-5 flex min-h-20 items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">
            {t("{0}에 배운 것", shortDate(date))}
          </h2>
          {lang === "en" && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("날짜는 한국 시간 기준이에요.")}
            </p>
          )}
        </div>
        {data?.[0] && data[0].stage > 0 && (
          <Sheep
            stage={data[0].stage}
            week={week}
            uid={me.uid}
            wil={data[0].wil}
            size={96}
          />
        )}
      </div>
      {data ? (
        <TilForm
          key={date}
          date={date}
          til={data[1]}
          stage={data[0]?.stage ?? 0}
          wil={data[0]?.wil ?? false}
        />
      ) : (
        <Status error={error} onRetry={reload} />
      )}
    </>
  )
}

function LastTodos({ wil }: { wil: Wil }) {
  const [todos, setTodos] = useState(wil.todos)
  async function toggle(i: number) {
    const next = todos.map((t, j) => (j === i ? { ...t, done: !t.done } : t))
    setTodos(next)
    try {
      await saveTodos(wil.id, next)
    } catch {
      setTodos(todos)
      toast.error(t("저장하지 못했어요."))
    }
  }
  return (
    <section className="mb-8 rounded-xl bg-muted p-5">
      <h2 className="font-semibold">{t("지난주에 정한 할 일")}</h2>
      <ul className="mt-3 space-y-2.5">
        {todos.map((t, i) => (
          <li key={i}>
            <label className="flex items-start gap-3">
              <Checkbox
                className="mt-1"
                checked={t.done}
                onCheckedChange={() => toggle(i)}
              />
              <span
                className={cn(t.done && "text-muted-foreground line-through")}
              >
                {t.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

function WilForm({
  week,
  wil,
  tils,
}: {
  week: string
  wil: Wil | null
  tils: Til[]
}) {
  const me = useMe()
  const nav = useNavigate()
  const { v, edit, clear } = useDraft(`wil:${me.uid}:${week}`, {
    learned: wil?.learned ?? "",
    sites: wil?.sites.length ? wil.sites : ([{ url: "", note: "" }] as Site[]),
    todos: wil?.todos.length
      ? wil.todos
      : ([{ text: "", done: false }] as Todo[]),
    visibility: wil?.visibility ?? ("public" as Visibility),
  })
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const bad = v.sites.some((s) => s.url.trim() && !safeUrl(s.url.trim()))
  const short = v.learned.trim().length < 10
  const setSite = (i: number, p: Partial<Site>) =>
    edit({ sites: v.sites.map((s, j) => (j === i ? { ...s, ...p } : s)) })
  async function save(e: FormEvent) {
    e.preventDefault()
    if (busy || bad || short) return
    setBusy(true)
    try {
      await saveWil(
        me,
        week,
        {
          learned: v.learned.trim(),
          visibility: v.visibility,
          sites: v.sites
            .filter((s) => s.url.trim())
            .map((s) => ({ url: safeUrl(s.url.trim())!, note: s.note.trim() })),
          todos: v.todos
            .filter((t) => t.text.trim())
            .map((t) => ({ text: t.text.trim(), done: t.done })),
        },
        !!wil
      )
      if (!wil) track("wil_create")
      clear()
      toast.success(
        wil
          ? t("WIL을 고쳤어요")
          : tils.length
            ? t("양이 장식을 달고 목장에 들어왔어요")
            : t("WIL을 저장했어요")
      )
      nav(`/wil/${me.uid}_${week}`)
    } catch (err) {
      toast.error(failText(err))
    }
    setBusy(false)
  }
  return (
    <form onSubmit={save} className="space-y-9">
      <div className="space-y-2">
        <Label htmlFor="learned" className="text-lg font-semibold">
          {t("이번 주에 배운 것")}
        </Label>
        <Textarea
          id="learned"
          className="min-h-48 text-base leading-relaxed"
          maxLength={10000}
          required
          value={v.learned}
          onChange={(e) => edit({ learned: e.target.value })}
          placeholder={t("아래 TIL을 훑어보고, 남길 것만 정리해 보세요")}
        />
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-3 text-lg font-semibold">
          {t("공유할 사이트")}
        </legend>
        {v.sites.map((s, i) => (
          <div
            key={i}
            className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_auto]"
          >
            <Input
              className="h-11 text-base"
              aria-label={t("사이트 {0} 주소", i + 1)}
              aria-invalid={!!s.url.trim() && !safeUrl(s.url.trim())}
              value={s.url}
              maxLength={500}
              onChange={(e) => setSite(i, { url: e.target.value })}
              placeholder={t("주소")}
            />
            <Input
              className="order-3 h-11 text-base sm:order-none"
              aria-label={t("사이트 {0} 설명", i + 1)}
              value={s.note}
              maxLength={100}
              onChange={(e) => setSite(i, { note: e.target.value })}
              placeholder={t("왜 좋았나요?")}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={t("이 사이트 지우기")}
              onClick={() => edit({ sites: v.sites.filter((_, j) => j !== i) })}
            >
              <X />
            </Button>
          </div>
        ))}
        {bad && (
          <p className="text-sm text-destructive">
            {t("열 수 없는 주소가 있어요. 주소를 확인해 주세요.")}
          </p>
        )}
        {v.sites.length < 10 && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => edit({ sites: [...v.sites, { url: "", note: "" }] })}
          >
            {t("사이트 추가")}
          </Button>
        )}
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">
          {t("다음 주에 할 일")}
        </legend>
        <ul ref={list} className="space-y-2">
          {v.todos.map((todo, i) => (
            <li key={i} className="flex gap-2">
              <Input
                className="h-11 text-base"
                aria-label={t("할 일 {0}", i + 1)}
                value={todo.text}
                maxLength={120}
                placeholder={t("한 가지씩 적어요")}
                onChange={(e) =>
                  edit({
                    todos: v.todos.map((x, j) =>
                      j === i ? { ...x, text: e.target.value } : x
                    ),
                  })
                }
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return
                  e.preventDefault()
                  if (!todo.text.trim() || v.todos.length >= 20) return
                  edit({ todos: [...v.todos, { text: "", done: false }] })
                  requestAnimationFrame(() =>
                    list.current
                      ?.querySelector<HTMLInputElement>("li:last-child input")
                      ?.focus()
                  )
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={t("이 할 일 지우기")}
                onClick={() =>
                  edit({ todos: v.todos.filter((_, j) => j !== i) })
                }
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
        {v.todos.length < 20 && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-3"
            onClick={() =>
              edit({ todos: [...v.todos, { text: "", done: false }] })
            }
          >
            {t("할 일 추가")}
          </Button>
        )}
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PublicSwitch
          value={v.visibility}
          onChange={(visibility) => edit({ visibility })}
        />
        <Button
          type="submit"
          className="h-11 px-6 text-base"
          disabled={busy || bad || short}
        >
          {busy
            ? t("저장하는 중")
            : wil
              ? t("고친 WIL 저장")
              : t("WIL 저장하기")}
        </Button>
      </div>
      <section>
        <h2 className="text-lg font-semibold">
          {t("이 주에 쓴 TIL {0}개", tils.length)}
        </h2>
        {tils.length ? (
          <ul className="-mx-3 mt-1 divide-y">
            {tils.map((t) => (
              <TilRow key={t.id} til={t} showName={false} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            {t(
              "이 주에는 TIL이 없어요. WIL은 쓸 수 있지만 양은 생기지 않아요."
            )}
          </p>
        )}
      </section>
    </form>
  )
}

function WilTab({ now }: { now: string }) {
  const me = useMe()
  const [params, setParams] = useSearchParams()
  const thisWeek = weekOf(now)
  const last = addDays(thisWeek, -7)
  const week = params.get("week") === last ? last : thisWeek
  const { data, error, reload } = useLoad(`wil:${me.uid}:${week}`, () =>
    Promise.all([
      getWil(`${me.uid}_${week}`),
      getWeekTils(me.uid, week, true),
      getWil(`${me.uid}_${addDays(week, -7)}`),
    ])
  )
  return (
    <>
      <div role="group" aria-label={t("어느 주")} className="mb-7 flex gap-2">
        {[last, thisWeek].map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={w === week}
            onClick={() =>
              setParams({ tab: "wil", week: w }, { replace: true })
            }
            className={cn(
              "rounded-lg border px-4 py-2 text-left text-sm",
              w === week ? "border-primary bg-accent" : "hover:bg-muted"
            )}
          >
            <span className="block font-semibold">
              {w === last ? t("지난주") : t("이번 주")}
            </span>
            <span className="text-xs text-muted-foreground">
              {weekLabel(w)}
            </span>
          </button>
        ))}
      </div>
      {data ? (
        <>
          {!!data[2]?.todos.length && (
            <LastTodos key={data[2].id} wil={data[2]} />
          )}
          <WilForm key={week} week={week} wil={data[0]} tils={data[1]} />
        </>
      ) : (
        <Status error={error} onRetry={reload} />
      )}
    </>
  )
}

export default function Write() {
  const [params, setParams] = useSearchParams()
  const [now] = useState(() => today())
  const tab = params.get("tab") === "wil" ? "wil" : "til"
  return (
    <div className="mx-auto max-w-2xl pt-6">
      <div className="mb-7 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("쓰기")}
        </h1>
        <Link to="/" className={linkButton({ variant: "ghost" })}>
          {t("닫기")}
        </Link>
      </div>
      <Tabs
        value={tab}
        onValueChange={(t) =>
          setParams(t === "wil" ? { tab: "wil" } : {}, { replace: true })
        }
      >
        <TabsList className="mb-6 h-11! w-full">
          <TabsTrigger value="til">{t("TIL · 오늘 배운 것")}</TabsTrigger>
          <TabsTrigger value="wil">{t("WIL · 한 주 정리")}</TabsTrigger>
        </TabsList>
        <TabsContent value="til">
          <TilTab now={now} />
          <div className="mt-10">
            <PluginGuide />
          </div>
        </TabsContent>
        <TabsContent value="wil">
          <WilTab now={now} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
