<p align="center">
  <img src="./maumgyeol-app/assets/icon.png" alt="마음결 앱 아이콘" width="108" />
</p>

<h1 align="center">마음결 (Maumgyeol)</h1>

<p align="center">
  <strong>긴 일기 없이, 조약돌 하나로 남기는 3초 마음 기록 달력</strong>
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/Platform-iOS%20%7C%20Android%20%7C%20Web-5E7C6B?style=flat-square" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-React%20Native-2A2825?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-C97D60?style=flat-square" />
  <img alt="Storage" src="https://img.shields.io/badge/Storage-SQLite%20(Local--First)-8FB3A2?style=flat-square" />
  <a href="https://github.com/juhee77/mindful-calendar/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/juhee77/mindful-calendar/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://juhee77.github.io/mindful-calendar/"><img alt="Live Mockup" src="https://img.shields.io/badge/Mockup-Live%20Demo-5E7C6B?style=flat-square" /></a>
  <a href="https://juhee77.github.io/mindful-calendar/app/"><img alt="Expo Web App" src="https://img.shields.io/badge/Expo%20App-Try%20on%20Web-C97D60?style=flat-square" /></a>
</p>

부담 없이 하루의 감정을 따뜻한 색과 둥근 조약돌로 달력에 채우고, 나를 편안하게 하는 취향과 기분 좋아진 일을 모아두며, 필요할 때만 은은하게 월경 주기·배란일까지 확인할 수 있는 **로컬 우선(Local-First) 마음챙김 크로스 플랫폼 앱**입니다.

- **라이브 목업 데모**: [https://juhee77.github.io/mindful-calendar/](https://juhee77.github.io/mindful-calendar/) (소스: [`mockup.html`](./mockup.html))
- **실제 Expo 웹 앱**: [https://juhee77.github.io/mindful-calendar/app/](https://juhee77.github.io/mindful-calendar/app/) (iOS · Android · Web · [`maumgyeol-app/`](./maumgyeol-app/))

---

## 화면 미리보기

<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="./docs/images/01-calendar-light.png" alt="감정 달력 라이트 모드 (Warm Paper)" width="240" /><br />
      <sub><strong>감정 달력 (Warm Paper)</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/02-calendar-secret-dark.png" alt="시크릿 리듬 및 저녁 모드 (Evening Calm)" width="240" /><br />
      <sub><strong>시크릿 리듬 (🌙) · 저녁 모드</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/03-checkin-sheet.png" alt="3초 감정 체크인 바텀시트" width="240" /><br />
      <sub><strong>3초 감정 체크인</strong></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/images/04-breathing-ritual.png" alt="4-6 호흡 리추얼 및 편안한 취향 제안" width="240" /><br />
      <sub><strong>4-6 호흡 리추얼 · 취향 제안</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/05-comforts.png" alt="나의 쉼표 취향 및 기분 좋아진 일 보관함" width="240" /><br />
      <sub><strong>나의 쉼표 (취향 · 기분 좋아진 일)</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/06-insights.png" alt="월간 마음 리포트" width="240" /><br />
      <sub><strong>월간 마음 리포트</strong></sub>
    </td>
  </tr>
</table>

---

## 핵심 기능 & 동작 흐름 (UX Flow)

```text
앱 실행
  └─▶ Warm Paper 스플래시 (BrandLogo · 저장소 로딩 동안 민감 기록 노출 방지)
        ├─▶ [생체인증 잠금 ON] LockOverlay 해제
        ├─▶ [최초 실행] 시작 설정 온보딩 모달 (선택 사항)
        │      ├─ "네, 여성이고 월경 주기도 기록할래요" → 직전 생리일/주기 입력
        │      ├─ "괜찮아요, 감정 달력만 쓸래요" → 바로 빈 달력 시작
        │      └─ "샘플 기록으로 먼저 둘러보기" → 샘플 데이터 즉시 체험
        └─▶ [재방문] 감정 달력 (시크릿 리듬 · 리포트 서랍은 항상 '숨김'으로 시작)
               ├─ 오늘 기록 없으면 → 상단 1줄 체크인 유도 배너 (기록 후 자동 소멸)
               ├─ 상단 🌙 탭 시에만 주기·배란일·생리 마커 표시
               └─ 백그라운드/비활성 전환 시 → 🌙/리포트 서랍 자동 닫힘 + 생체 잠금 재적용
```

1. **3초 감정 체크인 & 달력**
   - 6가지 감정 조약돌(`평온`, `기쁨`, `보통`, `지침`, `불안`, `속상`) 원탭 기록
   - 선택 입력: 상황 태그(기본 + **나만의 커스텀 태그 최대 20개 추가/삭제**), 오늘 기분 좋아진 일, 한 줄 메모(최대 80자)
   - **월간 뷰** / **연간 픽셀 뷰(Year in Pixels)** 전환 및 날짜별 기록 카드 조회·수정·확인 모달 기반 삭제
2. **4-6 호흡 리추얼 (기록 직후 피드백)**
   - 저장 직후 감정에 맞춘 위로 문구와 **`4초 들이쉬기 · 6초 내쉬기`** 호흡 애니메이션
   - `지침` · `불안` · `속상` 선택 시 내가 적어둔 **`편안한 취향`**을 함께 제안 (`다른 취향` 셔플 지원)
3. **나의 쉼표 (취향 & 기분 좋아진 일 보관함)**
   - `편안한 취향` / `기분 좋아진 일` 카테고리 구분, 즐겨찾기, 필터(`전체` / `편안한 취향` / `기분 좋아진 일` / `즐겨찾기`)
   - 체크인 시트에서 저장된 취향을 퀵 픽 칩으로 바로 채우고 보관함에도 자동 연동(중복 방지)
4. **원탭 시크릿 리듬 (`🌙`) — 월경 주기 · 배란일 예측 (선택 기능)**
   - **프라이버시 기본값**: 평소 홈 달력에는 순수한 감정 조약돌만 보이며, 상단 **`🌙`** 버튼을 누를 때만 주기 요약 바, 달력 우상단 마커, 범례, 시작일 토글이 표시됨
   - 직전 생리 시작일 + 평균 주기(21~45일) / 생리 기간(2~10일) 기반 **4주기 예상 생리일 · 배란일 · 가임기 · D-day** 계산 (UTC 타임존 안전 연산)
   - 리포트 탭에서도 **`🌙 내 몸의 리듬 보기`** 접이식 서랍으로 기본 숨김 처리
5. **월간 마음 리포트 · 기록 검색 & 프라이버시 설정**
   - 리포트 탭에서 바로 **이전/다음 달 이동**, **기록 검색**(메모·태그·감정 키워드, 결과 탭 시 달력 날짜로 즉시 이동)
   - **한 달 마음 포스터 저장 · 공유**: `Warm Paper` / `Evening Calm` 1080×1350 이미지 카드(생리·배란일 미포함) 내보내기
   - 기록한 날 수, 가장 많았던 마음, 6개 감정 분포 막대 차트, 태그별 우세 감정 패턴
   - **실제 OS 로컬 저녁 마음 알림** (`expo-notifications` 일일 반복 예약, 웹 자동 폴백), Face ID / 생체인증 잠금, `저녁 모드(다크 테마)` 전환
   - **커스텀 한글 글꼴 전환**: `Pretendard` (기본 선로딩) · `고운바탕` (명조, **선택 시 지연 로드**) · `시스템` (`expo-font` + `AppText`)
   - **홈 · 잠금 화면 위젯 & 원탭 딥링크**: iOS WidgetKit(`targets/widget/`) + Android AppWidget(`react-native-android-widget`), `maumgyeol://checkin?mood=<id>` 딥링크 체크인, 위젯에는 민감한 주기 데이터 미포함
   - **양방향 JSON 백업(내보내기 · 모바일 공유 시트 / 가져오기·복원)**, 삭제·초기화·복원 **확인 다이얼로그(`ConfirmDialog`)**, 자정 넘김 날짜 자동 갱신 및 저장 실패 피드백

---

## 디자인 시스템 & 컬러 팔레트

<p align="center">
  <img src="./docs/images/07-color-system.png" alt="마음결 컬러 시스템 및 감정 조약돌 팔레트" width="100%" />
</p>

> 폰트: 목업 `Pretendard Variable` (`ui-monospace` 고정폭 보조) / 앱 내장 `Pretendard` · `고운바탕` · `시스템` 전환 지원 (`expo-font`)

### 브랜드 & 뉴트럴

| 역할 | 라이트 (`Warm Paper`) | 다크 (`Evening Calm`) | 용도 |
| :--- | :--- | :--- | :--- |
| **Primary (Calm Sage)** | `#5E7C6B` | `#86AB96` | 주요 버튼, 활성 탭, 선택 링 |
| **Primary Soft** | `#E7EFEA` | `#25332B` | 선택 배경, 인사이트/유도 배너 |
| **Accent (Warm Clay)** | `#C97D60` | `#DF987B` | 기분 좋아진 일 콜아웃, 포인트 |
| **Canvas Background** | `#FAF7F2` | `#171614` | 앱 전체 배경 |
| **Surface** | `#FFFFFF` | `#22201D` | 달력 카드, 바텀시트, 모달 |
| **Text Primary** | `#2A2825` | `#F2EDE6` | 제목, 핵심 본문 |
| **Text Secondary** | `#6D6860` | `#B5AEA4` | 보조 설명, 날짜 라벨 |

### 감정 조약돌 (6 Mood Pebbles) & 시크릿 리듬 토큰

| 구분 | 이름 | HEX | 비고 |
| :--- | :--- | :--- | :--- |
| Mood | 평온 (`calm`) | `#8FB3A2` | 각 감정별 유기적 실루엣 차별화 |
| Mood | 기쁨 (`joy`) | `#F2C572` | |
| Mood | 보통 (`neutral`) | `#C7C1B8` | |
| Mood | 지침 (`tired`) | `#9CA9C9` | 호흡 리추얼에서 편안한 취향 제안 |
| Mood | 불안 (`anxious`) | `#E6A17C` | 호흡 리추얼에서 편안한 취향 제안 |
| Mood | 속상 (`heavy`) | `#D17F7B` | 호흡 리추얼에서 편안한 취향 제안 |
| Cycle | 생리 (`period`) | `#D9868A` | `🌙` 토글 ON 시에만 우상단 점/틴트 표시 |
| Cycle | 배란/가임기 (`ovulation`) | `#9B8CC2` | `🌙` 토글 ON 시에만 표시 |

### 브랜드 로고 에셋

- `Warm Paper` 배경 + 잔잔한 동심원 물결 + `Calm Sage` 조약돌 + 살구빛 클레이 조약돌 + 햇살 점
- PNG 6종 생성 스크립트: [`maumgyeol-app/scripts/generate-brand-assets.py`](./maumgyeol-app/scripts/generate-brand-assets.py)
- 인앱 벡터 컴포넌트: [`maumgyeol-app/src/components/BrandLogo.tsx`](./maumgyeol-app/src/components/BrandLogo.tsx)

---

## 프로젝트 구조

```text
mindful-calendar/
├── README.md
├── mockup.html                      # 인터랙티브 디자인 목업 & 컴포넌트 가이드
├── styles.css
├── app.js
└── maumgyeol-app/                   # React Native + Expo (TypeScript) 앱
    ├── App.tsx                      # SafeArea, 스플래시 게이트, 탭 셸, 웹 프레임
    ├── app.json                     # Expo / iOS / Android / 스플래시 / expo-sqlite 설정
    ├── package.json
    ├── vitest.config.ts             # 단위 테스트 & v8 커버리지 설정
    ├── assets/                      # icon, splash-icon, adaptive icons, favicon
    ├── scripts/
    │   └── generate-brand-assets.py # 4x 슈퍼샘플링 로고 PNG 생성기 (Pillow)
    └── src/
        ├── domain/                  # 순수 함수 · 불변 리듀서 · 검증 · 테스트
        │   ├── types.ts
        │   ├── moods.ts
        │   ├── dateUtils.ts
        │   ├── cycle.ts
        │   ├── insights.ts
        │   ├── validation.ts
        │   ├── reducers.ts
        │   ├── seedData.ts
        │   └── __tests__/
        ├── services/
        │   ├── storage/             # 네이티브 SQLite + AsyncStorage 자동 마이그레이션 / Web 폴백
        │   │   ├── types.ts
        │   │   ├── sqliteSchema.ts
        │   │   ├── sqliteRepository.ts
        │   │   ├── asyncStorageRepository.ts
        │   │   ├── migration.ts
        │   │   ├── index.native.ts  # iOS/Android: expo-sqlite (WAL + 트랜잭션)
        │   │   └── index.ts         # Web: AsyncStorage 자동 폴백
        │   ├── haptics.ts
        │   ├── biometrics.ts
        │   └── __tests__/
        ├── store/
        │   └── AppContext.tsx       # 전역 상태, 영속화, 백그라운드 자동 숨김/잠금
        ├── theme/
        │   ├── tokens.ts
        │   └── ThemeContext.tsx
        ├── components/              # BrandLogo, OrganicPebble, SegmentedControl, TabBar, Icons, ToastBanner
        └── features/                # calendar, comforts, insights, cycle, settings, lock
```

### 로컬 저장소 아키텍처 (`SQLite` + `AsyncStorage` 폴백)

- **네이티브 (iOS / Android)**: `expo-sqlite` (`maumgyeol.db`, `WAL` 모드, 트랜잭션 저장)
  - 테이블 4종: `mood_entries`, `comfort_items`, `period_starts`, `app_meta`
  - 기존 `AsyncStorage`(`maumgyeol:data:v1`) 데이터가 있을 경우 최초 실행 시 자동 마이그레이션
  - 프라이버시 원칙: `peekOpen` / `insightsCycleOpen`은 세션 메모리 전용이며 디스크에 저장되지 않음
- **웹 (Web)**: Metro 웹 번들에서 `expo-sqlite`를 분리해 `AsyncStorage`(`localStorage`)로 동작

---

## 실행 & 검증 방법

### 1. 디자인 목업 보기
[`mockup.html`](./mockup.html) 파일을 브라우저로 바로 열면 됩니다.

### 2. Expo 앱 실행
```bash
cd maumgyeol-app
npm install

# iOS 시뮬레이터
npm run ios

# Android 에뮬레이터 / 기기
npm run android

# 웹 브라우저 (모바일 프레임 중앙 정렬)
npm run web
```

### 3. 타입 검사 · 테스트 · 웹 빌드
```bash
cd maumgyeol-app

npm run typecheck                  # tsc --noEmit (0 errors)
npm run test:coverage              # Vitest + v8 coverage (54 tests, ~96% line coverage)
npx expo export --platform web     # 프로덕션 웹 번들 확인

# 홈/잠금 화면 위젯 포함 네이티브 빌드 (iOS WidgetKit / Android AppWidget)
npx expo prebuild --clean
npx expo run:ios                   # 또는 npx expo run:android

# EAS 빌드 (maumgyeol-app/eas.json 프로파일 포함)
npx eas-cli@latest build --profile preview
```

---

## 라이선스 & 개인정보 처리방침

- **라이선스**: [MIT License](./LICENSE)
- **개인정보 처리방침**: [PRIVACY.md](./PRIVACY.md) (100% 기기 로컬 저장, 서버 미전송, 위젯/포스터 주기 정보 미포함)

---

## 새 GitHub 저장소에 처음 푸시할 때

`create-expo-app`이 `maumgyeol-app/.git`을 자동 생성하므로, 루트 폴더(`mindful-calendar/`) 전체를 하나의 저장소로 올릴 때는 중첩 `.git`을 먼저 정리하세요.

```bash
cd /Users/juhee/IdeaProjects/mindful-calendar
rm -rf maumgyeol-app/.git

git init -b main
git add .
git commit -m "feat: 마음결 목업 및 크로스 플랫폼 Expo 앱 초기 구현"
gh repo create mindful-calendar --private --source=. --remote=origin --push
```

---

## 다음 확장 아이디어

- 선택적 클라우드 백업 (iCloud / Google Drive / Supabase) 및 AI 월간 회고
- App Store / Google Play 출시 자동화 (EAS Build & Submit)
