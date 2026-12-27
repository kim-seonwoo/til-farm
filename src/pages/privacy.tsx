import { lang } from "@/lib/i18n"
import { ConsentSetting } from "@/components/consent"
import { Link } from "react-router"

// 공개 배포 전에 반드시 채운다
const OPERATOR: string = lang === "en" ? "TIL Farm operator" : "TIL Farm 운영자"
const CONTACT: string = import.meta.env.VITE_CONTACT ?? ""
const todo = (v: string) => v || "[공개 전 입력 필요]"

const ko: [string, string[]][] = [
  [
    "수집하는 정보",
    [
      "로그인할 때 Google에서 이름, 이메일 주소, 프로필 사진 주소, 계정 식별값을 받습니다. 접속 기기와 IP 주소 같은 로그인 기록도 Firebase에 남을 수 있습니다.",
      "서비스에서 직접 입력한 이름, TIL, WIL, 댓글, 건초, 신고 내용을 저장합니다.",
      "쓰던 글은 사용하는 기기의 브라우저에 임시로 저장합니다.",
    ],
  ],
  [
    "방문 통계와 쿠키",
    [
      "동의한 경우에만 Google Analytics로 방문 통계를 모읍니다. 동의하기 전에는 Google Analytics를 불러오지 않습니다. 거절해도 모든 기능을 똑같이 쓸 수 있습니다.",
      "연 화면의 종류, 들어온 사이트, 화면에서 한 동작, 기기와 브라우저, 언어, IP 주소로 추정한 대략적인 지역을 모읍니다. 방문자를 구분하려고 _ga로 시작하는 쿠키를 최대 2년 동안 저장합니다. 글의 내용, 이름, 이메일, 계정 식별값은 보내지 않으며 광고에 쓰지 않습니다.",
      "통계는 Google이 미국을 비롯한 해외 서버에서 처리하고, 방문별 기록은 최대 14개월 보관합니다. 아래 버튼으로 언제든 바꿀 수 있고, 브라우저의 추적 거부 설정을 켜면 모으지 않습니다.",
    ],
  ],
  [
    "쓰는 목적",
    [
      "로그인과 본인 확인, 글과 양의 저장과 표시, 신고 처리에 씁니다. 동의한 방문 통계는 서비스를 고치는 데만 씁니다.",
    ],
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

const enSections: typeof ko = [
  [
    "What we collect",
    [
      "When you sign in, Google gives us your name, email address, profile photo URL and an account identifier. Firebase may also keep sign-in records such as your device and IP address.",
      "We store what you enter: your display name, TILs, WILs, comments, hay and reports.",
      "Unsaved drafts are kept in your browser on the device you use.",
    ],
  ],
  [
    "Analytics and cookies",
    [
      "We collect visit statistics with Google Analytics only if you agree. Nothing is loaded from Google Analytics before that, and everything works the same if you decline.",
      "We collect the type of page opened, the site you came from, actions on the page, your device and browser, language, and an approximate location based on your IP address. Cookies starting with _ga tell visitors apart and last up to two years. We don't send your posts, name, email address or account identifier, and we don't use this for advertising.",
      "Google processes the statistics on servers in the United States and other countries, and individual visit records are kept for up to 14 months. You can change your choice at any time with the button below. If your browser's do-not-track setting is on, we collect nothing.",
    ],
  ],
  [
    "Why we use it",
    [
      "Only to sign you in, to save and show your posts and sheep, and to handle reports. If you agree to analytics, we use it only to improve the service.",
    ],
  ],
  [
    "What other users can see",
    [
      "Everyone who is signed in can see your name, public posts and comments, your sheep's stages, and the dates you wrote.",
      "Only you and the admins can read private posts. Making a post private still shows that you wrote that day and your sheep's stage.",
      "Your email address and profile photo are never shown to other users.",
    ],
  ],
  [
    "Where it is stored",
    [
      "Google's Firebase handles sign-in, storage and hosting for us. Posts are stored in Seoul, South Korea. Sign-in data may be processed on Google servers in the United States and other countries.",
      "We don't sell your personal information or give it to any other third party.",
    ],
  ],
  [
    "How long we keep it",
    [
      "We keep your data until you ask us to close your account. You can delete your posts and comments at any time. To delete a post an admin has hidden, please contact us.",
      "To close your account, or to see, correct or delete your data, write to the address below. We'll confirm it's you, then remove your account and stored data.",
    ],
  ],
]
const en = lang === "en"
const sections = en ? enSections : ko

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link
        to={en ? "/en" : "/"}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        {en ? "Back to TIL Farm" : "TIL Farm으로 돌아가기"}
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">
        {en ? "Privacy policy" : "개인정보 처리방침"}
      </h1>
      {sections.map(([title, lines]) => (
        <section key={title} className="mt-9">
          <h2 className="text-lg font-semibold">{title}</h2>
          {lines.map((l) => (
            <p key={l} className="mt-2 leading-relaxed">
              {l}
            </p>
          ))}
          {(title === "방문 통계와 쿠키" ||
            title === "Analytics and cookies") && <ConsentSetting />}
        </section>
      ))}
      <section className="mt-9">
        <h2 className="text-lg font-semibold">
          {en ? "Operator and contact" : "운영자와 문의"}
        </h2>
        <p className="mt-2">
          {en ? "Operator" : "운영자"}: {todo(OPERATOR)}
        </p>
        <p className="mt-1">
          {en ? "Contact" : "문의"}: {todo(CONTACT)}
        </p>
      </section>
    </main>
  )
}
