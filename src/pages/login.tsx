import { lang, t } from "@/lib/i18n"
import { useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { signInDemo, signInGoogle } from "@/lib/auth"
import { DEMO } from "@/lib/firebase"
import { Landing } from "@/pages/landing"

export default function Login() {
  const [busy, setBusy] = useState(false)
  async function go(f: () => Promise<unknown>) {
    setBusy(true)
    try {
      await f()
    } catch (e) {
      const code = (e as { code?: string }).code
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      )
        toast.error(
          code === "auth/popup-blocked"
            ? t("브라우저가 로그인 창을 막았어요. 팝업을 허용해 주세요.")
            : t("로그인하지 못했어요. 다시 시도해 주세요.")
        )
      setBusy(false)
    }
  }
  return (
    <Landing>
      <Button
        className="h-12 w-full text-base"
        disabled={busy}
        onClick={() => go(signInGoogle)}
      >
        {t("Google로 시작하기")}
      </Button>
      {DEMO && (
        <Button
          variant="outline"
          className="mt-2 h-12 w-full text-base"
          disabled={busy}
          onClick={() => go(signInDemo)}
        >
          {t("체험 계정으로 둘러보기")}
        </Button>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        {t("시작하면 이름과 공개한 글이 다른 사용자에게 보여요.")}{" "}
        <Link
          to={lang === "en" ? "/en/privacy" : "/privacy"}
          className="underline underline-offset-2"
        >
          {t("개인정보 처리방침")}
        </Link>
      </p>
    </Landing>
  )
}
