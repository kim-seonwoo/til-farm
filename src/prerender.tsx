// 빌드 전용: 검색 로봇이 자바스크립트 없이도 읽을 수 있게 공개 화면을 HTML로 만든다
import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router"
import { Landing } from "@/pages/landing"
import Privacy from "@/pages/privacy"

export const landing = () =>
  renderToString(
    <StaticRouter location="/">
      <Landing>{null}</Landing>
    </StaticRouter>
  )
export const privacy = () =>
  renderToString(
    <StaticRouter location="/privacy">
      <Privacy />
    </StaticRouter>
  )
