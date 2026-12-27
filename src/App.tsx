import { lang, switchLang, t } from "@/lib/i18n"
import { lazy, Suspense, useLayoutEffect } from "react"
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router"
import { House, PenLine, Fence } from "lucide-react"
import { Toaster } from "sonner"
import { cn } from "cn"
import { AuthProvider, logOut, useAuth, useMe, wasSignedIn } from "@/lib/auth"
import { CONFIGURED, DEMO } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Status } from "@/components/bits"
import { Consent } from "@/components/consent"
import Login from "@/pages/login"
import Home from "@/pages/home"

const Write = lazy(() => import("@/pages/write"))
const Ranch = lazy(() => import("@/pages/ranch"))
const TilPage = lazy(() => import("@/pages/til"))
const WilPage = lazy(() => import("@/pages/wil"))
const Admin = lazy(() => import("@/pages/admin"))
const Privacy = lazy(() => import("@/pages/privacy"))

function Layout() {
  const me = useMe()
  const { pathname } = useLocation()
  const type = useNavigationType()
  // 새 화면은 맨 위에서, 뒤로 가기는 보던 자리에서 시작한다
  useLayoutEffect(() => {
    if (type !== "POP") window.scrollTo(0, 0)
  }, [pathname, type])
  const items = [
    { to: "/", label: t("모두의 목장"), icon: House },
    { to: "/write", label: t("쓰기"), icon: PenLine },
    { to: `/ranch/${me.uid}`, label: t("내 목장"), icon: Fence },
  ]
  return (
    <div className="min-h-svh pb-20 md:pb-0">
      <header className="mx-auto flex h-16 max-w-5xl items-center gap-8 px-5">
        <Link to="/" className="text-lg font-bold tracking-tight">
          TIL Farm
        </Link>
        <nav className="hidden gap-1 md:flex" aria-label={t("주 메뉴")}>
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  isActive
                    ? "bg-secondary"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 text-sm">
          {DEMO && (
            <span className="mr-2 rounded border px-2 py-0.5 text-xs text-muted-foreground">
              {t("체험 모드")}
            </span>
          )}
          {me.admin && (
            <Link
              to="/admin"
              className="px-2 py-2 text-muted-foreground hover:text-foreground"
            >
              {t("관리")}
            </Link>
          )}
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={switchLang}
          >
            {lang === "ko" ? "English" : "한국어"}
          </Button>
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={logOut}
          >
            {t("로그아웃")}
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pt-2 pb-20">
        <Suspense fallback={<Status />}>
          <Outlet />
        </Suspense>
      </main>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label={t("주 메뉴")}
      >
        {items.map((i) => (
          <NavLink
            key={i.to}
            to={i.to}
            end
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 py-2.5 text-xs",
                isActive
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              )
            }
          >
            <i.icon className="size-5" aria-hidden />
            {i.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function Gate() {
  const { me, loading, failed } = useAuth()
  if (!CONFIGURED)
    return (
      <Status>
        {t(
          "Firebase 설정이 없어요. .env.local을 채우거나 npm run demo로 실행해 주세요."
        )}
      </Status>
    )
  // 처음 온 사람은 로그인 확인을 기다리지 않고 소개를 바로 본다
  if (loading) return wasSignedIn() ? <Status /> : <Login />
  if (failed) return <Status error onRetry={() => location.reload()} />
  if (!me) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="en" element={<Home />} />
        <Route path="write" element={<Write />} />
        <Route path="ranch/:uid" element={<Ranch />} />
        <Route path="til/:id" element={<TilPage />} />
        <Route path="wil/:id" element={<WilPage />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<Status>{t("없는 주소예요.")}</Status>} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Status />}>
          <Routes>
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/en/privacy" element={<Privacy />} />
            <Route path="*" element={<Gate />} />
          </Routes>
        </Suspense>
        <Consent />
      </BrowserRouter>
      <Toaster position="top-center" theme="light" />
    </AuthProvider>
  )
}
