import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";
import type { ColorProp } from "react-native-android-widget";
import type { WidgetSnapshot } from "../../domain/types";

interface Props {
  snapshot: WidgetSnapshot;
}

export function MaumgyeolAndroidWidget({ snapshot }: Props) {
  const statusText = snapshot.todayMoodLabel
    ? `오늘의 마음: ${snapshot.todayMoodLabel} · ${snapshot.streakDays}일 연속`
    : "조약돌을 눌러 3초 만에 오늘을 남겨보세요";

  return (
    <FlexWidget
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: "#FAF7F2",
        borderRadius: 20,
        padding: 14,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <FlexWidget
        style={{
          width: "match_parent",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <FlexWidget style={{ flexDirection: "column" }}>
          <TextWidget
            text="마음결 · 오늘 어떤 색인가요?"
            style={{
              fontSize: 13,
              fontWeight: "bold",
              color: "#2A2825",
            }}
          />
          <TextWidget
            text={statusText}
            style={{
              fontSize: 11,
              color: "#6D6860",
              marginTop: 2,
            }}
          />
        </FlexWidget>
        <FlexWidget
          style={{
            backgroundColor: "#E7EFEA",
            borderRadius: 99,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <TextWidget
            text={`${snapshot.monthlyCount}일`}
            style={{
              fontSize: 11,
              fontWeight: "bold",
              color: "#5E7C6B",
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget
        style={{
          width: "match_parent",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        {snapshot.quickMoods.slice(0, 6).map((mood) => {
          const isToday = snapshot.todayMood === mood.id;
          return (
            <FlexWidget
              key={mood.id}
              clickAction="OPEN_URI"
              clickActionData={{ uri: mood.deepLink }}
              style={{
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FlexWidget
                style={{
                  width: 34,
                  height: 32,
                  borderRadius: 17,
                  backgroundColor: mood.hex as ColorProp,
                  borderWidth: isToday ? 2 : 0,
                  borderColor: isToday ? "#5E7C6B" : "#FAF7F2",
                }}
              />
              <TextWidget
                text={mood.label}
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: "#2A2825",
                  marginTop: 4,
                }}
              />
            </FlexWidget>
          );
        })}
      </FlexWidget>
    </FlexWidget>
  );
}
