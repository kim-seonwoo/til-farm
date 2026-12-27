import { Link } from "react-router"

// 공개 배포 전에 반드시 채운다
const OPERATOR = ""
const CONTACT: string = import.meta.env.VITE_CONTACT ?? ""
const todo = (v: string) => v || "[공개 전 입력 필요]"

const sections: [string, string[]][] = [
  [
    "수집하는 정보",
    [
      "로그인할 때 Google에서 이름, 이메일 주소, 프로필 사진 주소, 계정 식별값을 받습니다. 접속 기기와 IP 주소 같은 로그인 기록도 Firebase에 남을 수 있습니다.",
      "서비스에서 직접 입력한 이름, TIL, WIL, 댓글, 건초, 신고 내용을 저장합니다.",
      "쓰던 글은 사용하는 기기의 브라우저에 임시로 저장합니다. 광고나 방문 분석 도구는 쓰지 않습니다.",
    ],
  ],
  [
    "쓰는 목적",
    ["로그인과 본인 확인, 글과 양의 저장과 표시, 신고 처리에만 씁니다."],
  ],
  [
    "다른 사용자에게 보이는 정보",
    [
      "이름, 공개한 글과 댓글, 양의 단계와 글을 쓴 날짜는 로그인한 모든 사용자에게 보입니다.",
      "비공개 글의 내용은 본인과 관리자만 볼 수 있습니다. 글을 비공개로 해도 그날 썼다는 사실과 양의 단계는 보입니다.",
      "이메일 주소와 프로필 사진은 다른 사용자에게 보여주지 않습니다.",
    ],
  ],
  [
    "보관과 처리 위탁",
    [
      "로그인과 데이터 저장, 웹 제공을 Google의 Firebase에 맡깁니다. 글은 대한민국 서울 리전에 저장하고, 로그인 정보는 미국을 비롯한 해외의 Google 서버에서 처리될 수 있습니다.",
      "그 밖의 제3자에게 개인정보를 팔거나 넘기지 않습니다.",
    ],
  ],
  [
    "보관 기간과 삭제",
    [
      "정보는 탈퇴를 요청할 때까지 보관합니다. 글과 댓글은 언제든 직접 지울 수 있습니다. 단, 관리자가 숨긴 글은 문의로 삭제를 요청해 주세요.",
      "탈퇴, 열람, 정정, 삭제를 원하면 아래 연락처로 알려 주세요. 확인한 뒤 계정과 저장된 정보를 지웁니다.",
    ],
  ],
]

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link
        to="/"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        TIL Farm으로 돌아가기
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">
        개인정보 처리방침
      </h1>
      {sections.map(([title, lines]) => (
        <section key={title} className="mt-9">
          <h2 className="text-lg font-semibold">{title}</h2>
          {lines.map((l) => (
            <p key={l} className="mt-2 leading-relaxed">
              {l}
            </p>
          ))}
        </section>
      ))}
      <section className="mt-9">
        <h2 className="text-lg font-semibold">운영자와 문의</h2>
        <p className="mt-2">운영자: {todo(OPERATOR)}</p>
        <p className="mt-1">문의: {todo(CONTACT)}</p>
      </section>
    </main>
  )
}
