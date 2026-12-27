# TIL Farm

TIL을 쓰면 양이 자라고, WIL로 한 주를 마무리하면 장식을 단 양이 내 목장에 남는 웹입니다.

## 바로 체험하기

```bash
npm install
npm run demo
```

http://localhost:5173 을 열고 "체험 계정으로 둘러보기"를 누릅니다.
내 컴퓨터의 Firebase 에뮬레이터만 쓰며, 끄면 데이터가 사라집니다. Java 11 이상과 `firebase` CLI가 필요합니다.

| 명령 | 하는 일 |
|---|---|
| `npm run demo` | 예시 데이터로 전체 기능 실행 |
| `npm test` | 보안 규칙과 날짜 계산 테스트 |
| `npm run build` | 배포용 빌드 |

## 실제 서비스로 연결하기

1. Firebase 콘솔에서 새 프로젝트를 만들고 **Authentication > Google**과 **Firestore**(서울 `asia-northeast3`)를 켭니다.
2. 웹 앱을 추가하고 설정값을 `.env.example`과 같은 이름으로 `.env.local`에 넣습니다. `VITE_CONTACT`는 개인정보 처리방침에 표시할 문의 이메일입니다.
3. `firebase use --add`로 프로젝트를 고른 뒤 배포합니다.

   ```bash
   npm run build && firebase deploy --only firestore,hosting
   ```

4. 한 번 로그인한 다음, Firestore에 `admins/{내 uid}` 빈 문서를 만들면 신고 관리 화면이 열립니다.
