// 첫 화면이 번쩍이지 않게, 이미 로그인한 사람과 영어를 고른 사람을 먼저 가려낸다
try {
  if (localStorage.getItem("signed-in"))
    document.documentElement.dataset.returning = ""
  else if (location.pathname === "/" && localStorage.getItem("lang") === "en")
    location.replace("/en")
} catch {}
