import { addDaysToKey } from "./dateUtils";
import type { MoodEntry, PersistedDataV1 } from "./types";

function entry(
  mood: MoodEntry["mood"],
  tags: string[],
  memo: string,
  goodThing = ""
): MoodEntry {
  return { mood, tags, goodThing, memo, updatedAt: "2026-12-22T12:00:00.000Z" };
}

export function createSampleData(todayKey: string): PersistedDataV1 {
  const d = (offset: number) => addDaysToKey(todayKey, offset);

  const entries: Record<string, MoodEntry> = {
    [d(-1)]: entry("neutral", ["일", "휴식"], "큰 기복 없이 차분히 하루를 보냈다."),
    [d(-2)]: entry(
      "joy",
      ["관계", "산책"],
      "따뜻한 차 나누며 소소한 행복을 느꼈다.",
      "가까운 사람과 따뜻한 차를 함께 마셨다"
    ),
    [d(-3)]: entry("calm", ["운동", "수면"], "가벼운 스트레칭 후 몸도 마음도 부드러워졌다."),
    [d(-4)]: entry("joy", ["휴식", "독서"], "아침에 여유롭게 커피 내리고 좋아하는 책 완독."),
    [d(-5)]: entry(
      "calm",
      ["산책", "휴식"],
      "퇴근길 노을 색이 예뻐서 잠깐 멈춰 바라봤다.",
      "퇴근길 노을 색을 잠깐 멈춰 바라봤다"
    ),
    [d(-6)]: entry("anxious", ["일", "수면"], "머릿속이 복잡했지만 4-6 호흡으로 조금 진정했다."),
    [d(-7)]: entry("tired", ["일"], "집중이 잘 안 돼서 오늘은 일찍 마무리하기로."),
    [d(-8)]: entry(
      "joy",
      ["관계"],
      "팀원한테 고맙다는 메모를 받아 기분이 좋았다.",
      "팀원에게 고맙다는 짧은 메모를 받았다"
    ),
    [d(-9)]: entry("neutral", ["일"], "밀렸던 메일 정리하니 마음이 한결 가벼워졌다."),
    [d(-10)]: entry("calm", ["휴식", "음악"], "잔잔한 피아노 플레이리스트 틀어놓고 방 정리를 했다."),
    [d(-11)]: entry("heavy", ["관계"], "사소한 말 한마디가 계속 마음에 남았던 밤."),
    [d(-12)]: entry(
      "joy",
      ["운동", "음악"],
      "러닝 3km 완주! 끝나고 마신 물이 정말 달았다.",
      "러닝 3km 완주 후 마신 시원한 물"
    ),
    [d(-13)]: entry("neutral", ["독서"], "자기 전 20분 책 읽기로 하루를 조용히 닫았다."),
    [d(-14)]: entry("tired", ["일", "수면"], "잠을 설쳐서 오후 내내 졸렸다. 오늘은 푹 자자."),
    [d(-15)]: entry("calm", ["산책", "수면"], "찬바람이 상쾌해서 생각이 깔끔히 정리됐다."),
    [d(-16)]: entry("anxious", ["일"], "새 프로젝트 일정이 신경 쓰여 마음이 조금 조급했다."),
    [d(-17)]: entry("calm", ["운동", "휴식"], "가벼운 스트레칭 후 주말 낮잠 30분."),
    [d(-18)]: entry(
      "joy",
      ["관계", "휴식"],
      "오랜 친구와 저녁 먹으며 실컷 웃었다.",
      "오랜 친구와 실컷 웃었던 저녁"
    ),
    [d(-21)]: entry(
      "calm",
      ["휴식", "독서"],
      "따뜻한 루이보스 차 마시며 하루를 차분히 시작했다.",
      "따뜻한 루이보스 차 한 잔"
    ),
  };

  return {
    schemaVersion: 1,
    entries,
    comforts: [
      { id: "c1", type: "taste", text: "따뜻한 루이보스 차 한 잔 마시기", date: "", favorite: true },
      { id: "c2", type: "taste", text: "해 질 녘 이어폰 없이 15분 산책", date: "", favorite: false },
      { id: "c3", type: "taste", text: "비 오는 날 잔잔한 피아노 플레이리스트", date: "", favorite: true },
      { id: "c4", type: "taste", text: "갓 빨래한 이불에 얼굴 묻고 10분 쉬기", date: "", favorite: false },
      { id: "c5", type: "moment", text: "가까운 사람과 따뜻한 차를 함께 마셨다", date: d(-2), favorite: true },
      { id: "c6", type: "moment", text: "팀원에게 고맙다는 짧은 메모를 받았다", date: d(-8), favorite: false },
      { id: "c7", type: "moment", text: "러닝 3km 완주 후 마신 시원한 물", date: d(-12), favorite: false },
    ],
    cycle: {
      enabled: true,
      peekOpen: false,
      insightsCycleOpen: false,
      loggedStarts: [d(-21)],
      cycleLength: 28,
      periodLength: 5,
      onboardingCompleted: true,
    },
    settings: {
      theme: "light",
      reminderEnabled: true,
      reminderTime: "오후 9:30",
      biometricEnabled: false,
    },
  };
}

export function createEmptyData(): PersistedDataV1 {
  return {
    schemaVersion: 1,
    entries: {},
    comforts: [],
    cycle: {
      enabled: false,
      peekOpen: false,
      insightsCycleOpen: false,
      loggedStarts: [],
      cycleLength: 28,
      periodLength: 5,
      onboardingCompleted: false,
    },
    settings: {
      theme: "light",
      reminderEnabled: true,
      reminderTime: "오후 9:30",
      biometricEnabled: false,
    },
  };
}
