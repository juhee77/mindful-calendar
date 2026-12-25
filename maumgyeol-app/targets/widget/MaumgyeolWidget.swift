import SwiftUI
import WidgetKit

private let appGroupId = "group.com.maumgyeol.app"
private let storageKey = "maumgyeol:widget:v1"

struct WidgetQuickMood: Codable, Identifiable {
    let id: String
    let label: String
    let hex: String
    let deepLink: String
}

struct MaumgyeolSnapshot: Codable {
    let dateKey: String
    let todayMood: String?
    let todayMoodLabel: String?
    let todayMoodHex: String?
    let todayMemo: String
    let streakDays: Int
    let monthlyCount: Int
    let quickMoods: [WidgetQuickMood]

    static let placeholder = MaumgyeolSnapshot(
        dateKey: "2026-12-26",
        todayMood: "calm",
        todayMoodLabel: "평온",
        todayMoodHex: "#8FB3A2",
        todayMemo: "조약돌 하나로 남기는 오늘의 마음",
        streakDays: 5,
        monthlyCount: 18,
        quickMoods: [
            WidgetQuickMood(id: "calm", label: "평온", hex: "#8FB3A2", deepLink: "maumgyeol://checkin?mood=calm"),
            WidgetQuickMood(id: "joy", label: "기쁨", hex: "#F2C572", deepLink: "maumgyeol://checkin?mood=joy"),
            WidgetQuickMood(id: "neutral", label: "보통", hex: "#C7C1B8", deepLink: "maumgyeol://checkin?mood=neutral"),
            WidgetQuickMood(id: "tired", label: "지침", hex: "#9CA9C9", deepLink: "maumgyeol://checkin?mood=tired"),
            WidgetQuickMood(id: "anxious", label: "불안", hex: "#E6A17C", deepLink: "maumgyeol://checkin?mood=anxious"),
            WidgetQuickMood(id: "heavy", label: "속상", hex: "#D17F7B", deepLink: "maumgyeol://checkin?mood=heavy"),
        ]
    )
}

private func loadSnapshot() -> MaumgyeolSnapshot {
    guard
        let defaults = UserDefaults(suiteName: appGroupId),
        let raw = defaults.string(forKey: storageKey),
        let data = raw.data(using: .utf8),
        let decoded = try? JSONDecoder().decode(MaumgyeolSnapshot.self, from: data)
    else {
        return .placeholder
    }
    return decoded
}

private extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var value: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&value)
        let r = Double((value >> 16) & 0xFF) / 255.0
        let g = Double((value >> 8) & 0xFF) / 255.0
        let b = Double(value & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}

struct MaumgyeolEntry: TimelineEntry {
    let date: Date
    let snapshot: MaumgyeolSnapshot
}

struct MaumgyeolProvider: TimelineProvider {
    func placeholder(in context: Context) -> MaumgyeolEntry {
        MaumgyeolEntry(date: Date(), snapshot: .placeholder)
    }

    func getSnapshot(in context: Context, completion: @escaping (MaumgyeolEntry) -> Void) {
        completion(MaumgyeolEntry(date: Date(), snapshot: loadSnapshot()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<MaumgyeolEntry>) -> Void) {
        let entry = MaumgyeolEntry(date: Date(), snapshot: loadSnapshot())
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }
}

struct MaumgyeolWidgetView: View {
    @Environment(\.widgetFamily) var family
    var entry: MaumgyeolEntry

    private var snap: MaumgyeolSnapshot { entry.snapshot }
    private var pebbleColor: Color {
        Color(hex: snap.todayMoodHex ?? "#C7C1B8")
    }

    var body: some View {
        switch family {
        case .systemSmall:
            smallView
        case .systemMedium:
            mediumView
        case .accessoryCircular:
            circularLockView
        case .accessoryRectangular:
            rectangularLockView
        default:
            smallView
        }
    }

    private var smallView: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("마음결")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(Color(hex: "#5E7C6B"))
                Spacer()
                if snap.streakDays > 0 {
                    Text("\(snap.streakDays)일")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundColor(Color(hex: "#6D6860"))
                }
            }
            Spacer()
            HStack(spacing: 10) {
                Circle()
                    .fill(pebbleColor)
                    .frame(width: 34, height: 32)
                    .overlay(
                        Ellipse()
                            .fill(Color.white.opacity(0.35))
                            .frame(width: 10, height: 6)
                            .offset(x: -5, y: -6)
                    )
                VStack(alignment: .leading, spacing: 2) {
                    Text(snap.todayMoodLabel ?? "기록 전")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundColor(Color(hex: "#2A2825"))
                    Text(snap.todayMoodLabel == nil ? "탭해서 체크인" : "이번 달 \(snap.monthlyCount)일")
                        .font(.system(size: 11))
                        .foregroundColor(Color(hex: "#6D6860"))
                }
            }
        }
        .padding(14)
        .widgetURL(URL(string: "maumgyeol://checkin")!)
    }

    private var mediumView: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("마음결 · 오늘 어떤 색인가요?")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundColor(Color(hex: "#2A2825"))
                    Text(
                        snap.todayMoodLabel != nil
                            ? "오늘의 마음: \(snap.todayMoodLabel!) · \(snap.streakDays)일 연속"
                            : "조약돌을 탭해 3초 만에 오늘을 남겨보세요"
                    )
                    .font(.system(size: 11))
                    .foregroundColor(Color(hex: "#6D6860"))
                }
                Spacer()
                Text("\(snap.monthlyCount)일")
                    .font(.system(size: 11, weight: .bold))
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(Color(hex: "#E7EFEA"))
                    .foregroundColor(Color(hex: "#5E7C6B"))
                    .clipShape(Capsule())
            }

            HStack(spacing: 8) {
                ForEach(snap.quickMoods.prefix(6)) { mood in
                    Link(destination: URL(string: mood.deepLink)!) {
                        VStack(spacing: 5) {
                            Circle()
                                .fill(Color(hex: mood.hex))
                                .frame(width: 34, height: 32)
                                .overlay(
                                    Circle()
                                        .stroke(
                                            snap.todayMood == mood.id ? Color(hex: "#5E7C6B") : .clear,
                                            lineWidth: 2
                                        )
                                )
                            Text(mood.label)
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundColor(Color(hex: "#2A2825"))
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
        }
        .padding(14)
    }

    private var circularLockView: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: 1) {
                Text(snap.todayMoodLabel ?? "결")
                    .font(.system(size: 13, weight: .bold))
                if snap.streakDays > 0 {
                    Text("\(snap.streakDays)일")
                        .font(.system(size: 9))
                }
            }
        }
        .widgetURL(URL(string: "maumgyeol://checkin")!)
    }

    private var rectangularLockView: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("마음결")
                .font(.system(size: 12, weight: .bold))
            Text(
                snap.todayMoodLabel != nil
                    ? "오늘: \(snap.todayMoodLabel!) · \(snap.streakDays)일 연속"
                    : "오늘의 조약돌을 남겨보세요"
            )
            .font(.system(size: 11))
            .lineLimit(1)
        }
        .widgetURL(URL(string: "maumgyeol://checkin")!)
    }
}

struct MaumgyeolWidget: Widget {
    let kind: String = "MaumgyeolWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: MaumgyeolProvider()) { entry in
            if #available(iOS 17.0, *) {
                MaumgyeolWidgetView(entry: entry)
                    .containerBackground(Color(hex: "#FAF7F2"), for: .widget)
            } else {
                MaumgyeolWidgetView(entry: entry)
                    .background(Color(hex: "#FAF7F2"))
            }
        }
        .configurationDisplayName("마음결 오늘의 마음")
        .description("오늘의 감정 조약돌을 확인하고 원탭으로 체크인하세요.")
        .supportedFamilies([
            .systemSmall,
            .systemMedium,
            .accessoryCircular,
            .accessoryRectangular,
        ])
    }
}
