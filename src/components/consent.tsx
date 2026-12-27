import { useEffect } from "react"
import { Link, useLocation } from "react-router"
import { Button } from "@/components/ui/button"
import { setConsent, trackPage, useConsent } from "@/lib/analytics"
import { lang, t } from "@/lib/i18n"

export function Consent() {
  const { pathname } = useLocation()
  const choice = useConsent()
  useEffect(() => {
    if (choice === "yes") trackPage(pathname)
  }, [choice, pathname])
  if (choice !== null) return null
  return (
    <section
      aria-label={t("방문 통계 동의")}
      className="fixed inset-x-4 bottom-20 z-40 rounded-2xl border bg-background p-4 shadow-lg md:right-6 md:bottom-6 md:left-auto md:w-96"
    >
      <p className="text-sm leading-relaxed">
        {t(
          "서비스를 고치는 데 참고하도록 방문 통계를 모아도 될까요? Google Analytics 쿠키를 써요."
        )}{" "}
        <Link
          to={lang === "en" ? "/en/privacy" : "/privacy"}
          className="underline underline-offset-2"
        >
          {t("자세히 보기")}
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" size="lg" onClick={() => setConsent(false)}>
          {t("거절")}
        </Button>
        <Button variant="outline" size="lg" onClick={() => setConsent(true)}>
          {t("동의")}
        </Button>
      </div>
    </section>
  )
}

/** 처리방침에서 언제든 고른 것을 바꾼다. */
export function ConsentSetting() {
  const choice = useConsent()
  if (choice === null) return null
  return (
    <Button
      variant="outline"
      size="lg"
      className="mt-3"
      onClick={() => setConsent(choice !== "yes")}
    >
      {choice === "yes" ? t("방문 통계 끄기") : t("방문 통계 켜기")}
    </Button>
  )
}
