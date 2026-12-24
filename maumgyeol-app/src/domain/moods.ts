import type { MoodDefinition, MoodId } from "./types";

export const MOODS: readonly MoodDefinition[] = Object.freeze([
  {
    id: "calm",
    label: "평온",
    hex: "#8FB3A2",
    ritualTitle: "고요한 숨을 고른 하루네요",
    ritualMessage:
      "이 편안한 온도가 오래 남을 수 있도록, 어깨에 힘을 풀고 천천히 한 번 더 들이쉬어 보세요.",
    shapeVariant: 0,
  },
  {
    id: "joy",
    label: "기쁨",
    hex: "#F2C572",
    ritualTitle: "따뜻한 빛이 머문 하루였어요",
    ritualMessage:
      "오늘 웃었던 작은 순간의 감각을 잠깐 떠올려 보세요. 이 기억은 지친 날의 좋은 쉼터가 됩니다.",
    shapeVariant: 1,
  },
  {
    id: "neutral",
    label: "보통",
    hex: "#C7C1B8",
    ritualTitle: "무던하게 흘러간 하루도 소중해요",
    ritualMessage:
      "큰일 없이 지나간 평범한 하루를 가만히 안아주며, 오늘 수고한 나에게 가볍게 인사해 주세요.",
    shapeVariant: 2,
  },
  {
    id: "tired",
    label: "지침",
    hex: "#9CA9C9",
    ritualTitle: "오늘 정말 많이 애쓰셨어요",
    ritualMessage:
      "더 잘하려 하지 않아도 괜찮습니다. 4초 들이쉬고 6초 길게 내쉬며 긴장을 바닥에 내려놓아 보세요.",
    shapeVariant: 3,
  },
  {
    id: "anxious",
    label: "불안",
    hex: "#E6A17C",
    ritualTitle: "흔들리는 마음, 잠시 멈춰 숨 쉬어요",
    ritualMessage:
      "아직 오지 않은 걱정 대신 지금 발바닥이 닿은 감각에 집중해 보세요. 내쉬는 숨을 조금 더 길게 가져갑니다.",
    shapeVariant: 4,
  },
  {
    id: "heavy",
    label: "속상",
    hex: "#D17F7B",
    ritualTitle: "무거운 마음을 꺼내줘서 고마워요",
    ritualMessage:
      "억지로 괜찮아지려 하지 않아도 됩니다. 숨결이 드나드는 속도에 맞춰 마음을 천천히 달래주세요.",
    shapeVariant: 5,
  },
]);

export const MOOD_MAP: Readonly<Record<MoodId, MoodDefinition>> = Object.freeze(
  MOODS.reduce(
    (acc, mood) => ({ ...acc, [mood.id]: mood }),
    {} as Record<MoodId, MoodDefinition>
  )
);

export const VALID_MOOD_IDS: ReadonlySet<string> = new Set(
  MOODS.map((m) => m.id)
);

export const HEAVY_MOODS: readonly MoodId[] = Object.freeze([
  "tired",
  "anxious",
  "heavy",
]);

export const DEFAULT_TAGS: readonly string[] = Object.freeze([
  "수면",
  "일",
  "관계",
  "운동",
  "휴식",
  "산책",
  "독서",
  "음악",
]);

export const REMINDER_TIMES: readonly string[] = Object.freeze([
  "오후 8:30",
  "오후 9:30",
  "오후 10:00",
  "오후 10:30",
  "오후 11:00",
]);

export const WEEKDAYS_KO: readonly string[] = Object.freeze([
  "일",
  "월",
  "화",
  "수",
  "목",
  "금",
  "토",
]);
