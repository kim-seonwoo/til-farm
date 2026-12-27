import { useCallback, useEffect, useState } from "react"

/** key가 바뀔 때마다 다시 읽는다. 늦게 온 이전 응답은 버린다. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [st, set] = useState<{ key: string; data?: T; error?: boolean }>({
    key: "",
  })
  const [n, setN] = useState(0)
  const full = `${key}#${n}`
  useEffect(() => {
    let live = true
    load().then(
      (data) => live && set({ key: full, data }),
      (e) => {
        console.error(e)
        if (live) set({ key: full, error: true })
      }
    )
    return () => {
      live = false
    }
    // load는 key로 정해지므로 의존성에 넣지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full])
  const reload = useCallback(() => setN((x) => x + 1), [])
  const setData = useCallback(
    (f: (d: T) => T) =>
      set((o) => (o.data === undefined ? o : { ...o, data: f(o.data) })),
    []
  )
  const same = st.key.startsWith(key + "#")
  return {
    data: same ? st.data : undefined,
    error: same && !!st.error,
    loading: st.key !== full,
    reload,
    setData,
  }
}
