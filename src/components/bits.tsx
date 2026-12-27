import { t } from "@/lib/i18n"
import { useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { cn } from "cn"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { cheer, hasCheered, report, type Kind } from "@/lib/data"
import { useMe } from "@/lib/auth"
import { useLoad } from "@/lib/use-load"
import { dayName, shortDate, today, weekDays } from "@/lib/week"

export function Hay({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      className={cn("size-4", className)}
      aria-hidden
    >
      <path d="M12 21V4M12 21C11 14 8 9 4.500 6.500M12 21c1-7 4-12 7.500-14.500M7.500 15.500h9" />
    </svg>
  )
}

export function CheerButton({
  kind,
  id,
  owner,
  count,
  onCheer,
}: {
  kind: Kind
  id: string
  owner: string
  count: number
  onCheer?: (n: number) => void
}) {
  const me = useMe()
  const [n, setN] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const own = owner === me.uid
  const { data: before } = useLoad(`cheer:${kind}:${id}`, () =>
    own ? Promise.resolve(false) : hasCheered(kind, id, me.uid)
  )
  const done = n !== null || !!before
  if (own)
    return (
      <span className="inline-flex h-9 items-center gap-1.5 text-sm text-muted-foreground">
        <Hay /> {t("받은 건초 {0}", count)}
      </span>
    )
  async function give() {
    setBusy(true)
    try {
      const v = await cheer(kind, id, me.uid)
      setN(v)
      onCheer?.(v)
    } catch {
      toast.error(t("건초를 주지 못했어요. 잠시 뒤 다시 눌러 주세요."))
    }
    setBusy(false)
  }
  return (
    <Button
      variant={done ? "secondary" : "outline"}
      size="lg"
      className="relative"
      disabled={busy || done || before === undefined}
      onClick={give}
    >
      <Hay /> {done ? t("건초를 줬어요") : t("건초 주기")}{" "}
      <span className="tabular-nums">{n ?? count}</span>
      {n !== null && (
        <motion.span
          className="pointer-events-none absolute -top-2 right-3 text-primary"
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: -26, opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          <Hay className="size-5" />
        </motion.span>
      )}
    </Button>
  )
}

export function ReportButton({ path }: { path: string }) {
  const me = useMe()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  async function send() {
    try {
      await report(me.uid, path, reason.trim())
      toast.success(t("신고를 보냈어요. 관리자가 확인할게요."))
      setOpen(false)
    } catch (e) {
      toast.error(
        (e as { code?: string }).code === "permission-denied"
          ? t("이미 신고한 글이에요.")
          : t("신고를 보내지 못했어요.")
      )
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        {t("신고")}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("이 글을 신고할까요?")}</DialogTitle>
          <DialogDescription>
            {t("신고한 사람은 글쓴이에게 알려지지 않아요.")}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label={t("신고 이유")}
          value={reason}
          maxLength={300}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("어떤 점이 문제인지 적어 주세요")}
        />
        <DialogFooter>
          <Button disabled={!reason.trim()} onClick={send}>
            {t("신고 보내기")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function Confirm({
  trigger,
  title,
  text,
  action,
  onConfirm,
}: {
  trigger: string
  title: string
  text: string
  action: string
  onConfirm: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        {trigger}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{text}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onConfirm()
                setOpen(false)
              } catch {
                toast.error(t("처리하지 못했어요. 잠시 뒤 다시 시도해 주세요."))
              }
              setBusy(false)
            }}
          >
            {action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function WeekDots({
  week,
  days,
  className,
}: {
  week: string
  days: string[]
  className?: string
}) {
  const now = today()
  return (
    <ol className={cn("flex gap-1.5", className)}>
      {weekDays(week).map((d) => {
        const on = days.includes(d)
        return (
          <li
            key={d}
            aria-label={`${shortDate(d)} ${on ? t("씀") : t("안 씀")}`}
            className={cn(
              "grid size-8 place-items-center rounded-full border text-xs",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input text-muted-foreground",
              d === now &&
                !on &&
                "border-2 border-primary font-semibold text-primary"
            )}
          >
            {dayName(d)}
          </li>
        )
      })}
    </ol>
  )
}

export function Status({
  error,
  onRetry,
  children,
}: {
  error?: boolean
  onRetry?: () => void
  children?: ReactNode
}) {
  return (
    <div
      className="py-10 text-center text-sm text-muted-foreground"
      role="status"
    >
      {error ? (
        <>
          <p>{t("불러오지 못했어요.")}</p>
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={onRetry}
            >
              {t("다시 불러오기")}
            </Button>
          )}
        </>
      ) : (
        (children ?? t("불러오는 중"))
      )}
    </div>
  )
}
