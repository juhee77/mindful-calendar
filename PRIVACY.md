# 마음결 (Maumgyeol) 개인정보 처리방침 / Privacy Policy

최종 업데이트: 2026-12-27

---

## 한국어

**마음결(Maumgyeol)**은 사용자의 마음을 다루는 앱으로서 **로컬 우선(Local-First) · 무수집 원칙**을 지킵니다.

1. **수집하는 개인정보**: 없음. 마음결은 별도의 회원가입이나 원격 서버를 운영하지 않습니다.
2. **데이터 저장 위치**:
   - 감정 기록, 한 줄 메모, 나의 쉼표(취향·기분 좋아진 일), 커스텀 태그, 선택형 월경 주기·배란일 기록은 **모두 사용자의 기기 내부(iOS/Android SQLite 또는 웹 `localStorage`)에만 저장**됩니다.
   - 개발자나 제3자 서버로 전송·분석·광고 추적되지 않습니다.
3. **생체인증 (Face ID / Touch ID / 생체 잠금)**:
   - 앱 잠금 기능은 기기 OS의 로컬 생체인증 API(`expo-local-authentication`)를 통해 기기 내에서만 검증되며, 생체 정보는 앱이 읽거나 저장하지 않습니다.
4. **로컬 알림**:
   - 저녁 마음 알림은 OS의 로컬 알림 예약 기능(`expo-notifications`)만 사용하며 외부 푸시 서버를 거치지 않습니다.
5. **홈 · 잠금 화면 위젯**:
   - iOS App Group(`group.com.maumgyeol.app`) 및 기기 저장소에 **오늘의 감정 조약돌, 연속 기록 일수, 이번 달 기록 수**만 공유합니다.
   - 민감한 **월경 주기·배란일 정보는 위젯 및 공유 포스터에 절대 포함되지 않습니다.**
6. **백업 및 삭제**:
   - 사용자는 `설정 → 데이터 백업 (JSON)`에서 데이터를 직접 내보내거나 복원할 수 있으며, `설정 → 기록 비우고 새로 시작` 또는 앱 삭제를 통해 모든 기기 내 데이터를 즉시 완전히 삭제할 수 있습니다.
7. **문의**: [GitHub Issues](https://github.com/juhee77/mindful-calendar/issues)

---

## English

**Maumgyeol** is designed with a **Local-First, zero-collection** privacy model.

1. **Personal Data Collected**: None. Maumgyeol does not require accounts and operates no remote backend servers.
2. **Data Storage**:
   - Mood entries, notes, comfort archive items, custom tags, and optional menstrual/ovulation cycle records are stored **exclusively on your device** (SQLite on iOS/Android, `localStorage` on Web).
   - No user data is transmitted, sold, or used for analytics or advertising.
3. **Biometric Lock**:
   - Optional app lock uses OS-level local authentication (`expo-local-authentication`). Biometric data never leaves the device and is never accessible to the app.
4. **Notifications**:
   - Evening check-in reminders are scheduled locally on-device (`expo-notifications`) with no external push server.
5. **Home & Lock Screen Widgets**:
   - Only today's mood pebble, logging streak, and monthly entry count are mirrored to the widget container (`group.com.maumgyeol.app`).
   - Sensitive cycle/ovulation data is **never** included in widgets or exported monthly posters.
6. **Backup & Deletion**:
   - You can export/restore JSON backups manually in Settings and permanently delete all local data at any time via Settings → Reset or by uninstalling the app.
7. **Contact**: [GitHub Issues](https://github.com/juhee77/mindful-calendar/issues)
