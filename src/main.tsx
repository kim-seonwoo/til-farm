import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { lang } from "@/lib/i18n"
import "./index.css"
import App from "./App.tsx"

document.documentElement.lang = lang
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
