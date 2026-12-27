[English](README.en.md)

# TIL Farm

**오늘 배운 것을 쓰면 양이 자라요.** https://til-farm.web.app

![1단계 털뭉치부터 7단계 희귀 양까지 자라는 클레이 양 일곱 마리](public/og.png)

- **TIL**: 하루 하나 씁니다. 쓴 날만큼 그 주의 양이 1단계에서 7단계까지 자랍니다.
- **희귀 양**: 7일을 모두 채우면 그 주의 색을 가진 양이 됩니다.
- **WIL**: 한 주의 TIL을 모아 보며 배운 것, 공유할 사이트, 다음 주에 할 일을 정리합니다. 다 쓰면 양이 장식을 답니다.
- **목장**: 지금까지 키운 양이 울타리 안을 돌아다닙니다. 다른 사람의 목장에 건초를 주고 WIL에 댓글을 남길 수 있습니다.
- 한국어와 영어를 지원합니다. 날짜와 주는 한국 시간을 따릅니다.

## Claude Code에서 쓰기

오늘 Claude Code와 한 작업에서 배운 것을 TIL 초안으로 정리하고, 내용이 채워진 쓰기 화면을 열어 줍니다. Node.js가 필요합니다. Claude Code에서 한 줄씩 입력합니다.

```
/plugin marketplace add kim-seonwoo/til-farm
/plugin install til-farm@til-farm
```

그다음부터 `/til`, 또는 `/til 캐시가 안 지워지던 이유`처럼 주제를 붙여 실행합니다.

초안은 주소의 `#` 뒤에 담겨 브라우저로만 전달되고, **저장을 누르기 전에는 TIL Farm에 올라가지 않습니다.** 오늘 쓴 글이 있으면 뒤에 덧붙입니다.

## 내 컴퓨터에서 체험하기

Node 22.12 이상, Java 11 이상, [Firebase CLI](https://firebase.google.com/docs/cli)가 필요합니다.

```bash
npm install
npm run demo
```

http://localhost:5173 을 열고 "체험 계정으로 둘러보기"를 누릅니다. 내 컴퓨터의 Firebase 에뮬레이터만 쓰며, 끄면 데이터가 사라집니다.

| 명령 | 하는 일 |
|---|---|
| `npm run demo` | 예시 데이터로 전체 기능 실행 |
| `npm test` | 보안 규칙과 날짜 계산 테스트 |
| `npm run build` | 배포용 빌드 (공개 페이지는 HTML로 미리 만듦) |

## 구조

React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Firebase(Auth, Firestore, Hosting). 별도 서버 없이 `firestore.rules`가 하루 한 편, 같은 주 안에서만 쓰기, 양의 단계, 공개 범위를 검사합니다.

| 위치 | 내용 |
|---|---|
| `src/pages` | 화면 |
| `src/lib` | 데이터, 날짜, 양, 번역 |
| `src/lib/en.ts` | 영어 문구. 한국어 문장이 열쇠이고, 번역이 빠지면 컴파일되지 않음 |
| `firestore.rules`, `tests` | 보안 규칙과 테스트 |

## 직접 운영하기

1. Firebase 콘솔에서 새 프로젝트를 만들고 **Authentication > Google**과 **Firestore**(서울 `asia-northeast3`)를 켭니다.
2. 웹 앱을 추가하고 설정값을 `.env.example`과 같은 이름으로 `.env.local`에 넣습니다. `VITE_CONTACT`는 개인정보 처리방침에 표시할 문의 이메일입니다.
3. `index.html`, `scripts/prerender.mjs`, `public/robots.txt`, `public/sitemap.xml`의 `til-farm.web.app`을 내 주소로 바꿉니다.
4. `firebase use --add`로 프로젝트를 고른 뒤 배포합니다.

   ```bash
   npm run build && firebase deploy --only firestore,hosting
   ```

5. 한 번 로그인한 다음, Firestore에 `admins/{내 uid}` 빈 문서를 만들면 신고 관리 화면이 열립니다.
