import { describe, expect, it } from "vitest";
import { parseReminderTime } from "../notifications/timeParser";

describe("parseReminderTime", () => {
  it("parses Korean AM/PM reminder time labels correctly", () => {
    expect(parseReminderTime("오후 9:30")).toEqual({ hour: 21, minute: 30 });
    expect(parseReminderTime("오후 12:00")).toEqual({ hour: 12, minute: 0 });
    expect(parseReminderTime("오전 12:15")).toEqual({ hour: 0, minute: 15 });
    expect(parseReminderTime("오전 8:05")).toEqual({ hour: 8, minute: 5 });
    expect(parseReminderTime("오후 11:00")).toEqual({ hour: 23, minute: 0 });
  });

  it("returns null for invalid reminder time strings", () => {
    expect(parseReminderTime("")).toBeNull();
    expect(parseReminderTime("21:30")).toBeNull();
    expect(parseReminderTime("오후 13:00")).toBeNull();
    expect(parseReminderTime("오전 0:30")).toBeNull();
    expect(parseReminderTime("오전 9:65")).toBeNull();
  });
});
