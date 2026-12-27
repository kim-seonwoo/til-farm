import { useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Sheep } from "@/components/sheep"
import { signInDemo, signInGoogle } from "@/lib/auth"
import { DEMO } from "@/lib/firebase"
import { today, weekOf } from "@/lib/week"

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
            ? "브라우저가 로그인 창을 막았어요. 팝업을 허용해 주세요."
            : "로그인하지 못했어요. 다시 시도해 주세요."
        )
      setBusy(false)
    }
  }
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col items-center justify-center px-6 text-center">
      <Sheep stage={4} week={weekOf(today())} size={240} />
      <h1 className="mt-8 text-3xl font-bold tracking-tight">TIL Farm</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        오늘 배운 것을 쓰면 양이 자라요.
        <br />
        일주일이면 한 마리가 목장에 들어와요.
      </p>
      <Button
        className="mt-8 h-12 w-full text-base"
        disabled={busy}
        onClick={() => go(signInGoogle)}
      >
        Google로 시작하기
      </Button>
      {DEMO && (
        <Button
          variant="outline"
          className="mt-2 h-12 w-full text-base"
          disabled={busy}
          onClick={() => go(signInDemo)}
        >
          체험 계정으로 둘러보기
        </Button>
      )}
      <p className="mt-6 text-xs text-muted-foreground">
        시작하면 이름과 공개한 글이 다른 사용자에게 보여요.{" "}
        <Link to="/privacy" className="underline underline-offset-2">
          개인정보 처리방침
        </Link>
      </p>
    </main>
  )
}
