import { describe, expect, it } from "vitest";
import {
  getLocaleDefaults,
  getWeekdayNames,
  getWeekStartFromLanguageTags,
} from "@/lib/datetime/locales";

// Tripwire: these lock the CLDR-derived defaults so an ICU/Node upgrade that
// shifts one fails loudly.
describe("getLocaleDefaults", () => {
  it("uses a 12-hour clock and Sunday week start for en (US)", () => {
    expect(getLocaleDefaults("en")).toEqual({
      timeFormat: "hours12",
      weekStart: 0,
    });
  });

  it("uses a 24-hour clock and Monday week start for en-GB", () => {
    expect(getLocaleDefaults("en-GB")).toEqual({
      timeFormat: "hours24",
      weekStart: 1,
    });
  });

  it("uses a 24-hour clock and Monday week start for de", () => {
    expect(getLocaleDefaults("de")).toEqual({
      timeFormat: "hours24",
      weekStart: 1,
    });
  });

  it("trusts CLDR's Sunday week start for Portugal (pt)", () => {
    expect(getLocaleDefaults("pt")).toEqual({
      timeFormat: "hours24",
      weekStart: 0,
    });
  });
});

// Order follows the locale's default week start; `day` stays canonical
// (0=Sunday .. 6=Saturday) regardless of position.
describe("getWeekdayNames", () => {
  it("starts with Sunday for en", () => {
    expect(getWeekdayNames("en")).toEqual([
      { day: 0, label: "Sunday", short: "Sun", narrow: "S" },
      { day: 1, label: "Monday", short: "Mon", narrow: "M" },
      { day: 2, label: "Tuesday", short: "Tue", narrow: "T" },
      { day: 3, label: "Wednesday", short: "Wed", narrow: "W" },
      { day: 4, label: "Thursday", short: "Thu", narrow: "T" },
      { day: 5, label: "Friday", short: "Fri", narrow: "F" },
      { day: 6, label: "Saturday", short: "Sat", narrow: "S" },
    ]);
  });

  it("starts with Monday for de, keeping canonical day numbers", () => {
    const weekdays = getWeekdayNames("de");
    expect(weekdays[0]).toEqual({
      day: 1,
      label: "Montag",
      short: "Mo",
      narrow: "M",
    });
    expect(weekdays[6]).toEqual({
      day: 0,
      label: "Sonntag",
      short: "So",
      narrow: "S",
    });
  });

  // Every Arabic day name starts with the article "ال", so compact pickers
  // fall back to these one-letter forms.
  it("gives a distinct narrow name for each day in ar", () => {
    const narrow = getWeekdayNames("ar").map((weekday) => weekday.narrow);
    expect(new Set(narrow).size).toBe(7);
  });

  it("localizes the abbreviated names", () => {
    expect(getWeekdayNames("fr").map((day) => day.short)).toContain("lun.");
    expect(getWeekdayNames("es").map((day) => day.short)).toContain("lun");
  });
});

describe("getWeekStartFromLanguageTags", () => {
  const fromTags = (locale: string, tags: string[]) =>
    getWeekStartFromLanguageTags({ locale, tags });

  it("uses the browser region under the bare en UI", () => {
    expect(fromTags("en", ["en-SE", "en"])).toBe(1);
    expect(fromTags("en", ["sv-SE"])).toBe(1);
    expect(fromTags("en", ["en-US"])).toBe(0);
  });

  it("skips tags without a region", () => {
    expect(fromTags("en", ["en", "sv", "en-GB"])).toBe(1);
    expect(fromTags("en", ["en", "sv"])).toBeUndefined();
  });

  it("leaves every other UI locale on its own default", () => {
    expect(fromTags("en-GB", ["en-US"])).toBeUndefined();
    expect(fromTags("de", ["en-US"])).toBeUndefined();
    expect(fromTags("sv", ["en-US"])).toBeUndefined();
  });

  it("skips tags that Intl rejects", () => {
    expect(fromTags("en", ["not_a_tag", "en-GB"])).toBe(1);
    expect(fromTags("en", ["not_a_tag"])).toBeUndefined();
    expect(fromTags("en", [])).toBeUndefined();
  });
});
