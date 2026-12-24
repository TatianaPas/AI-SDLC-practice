import { describe, expect, it } from "vitest";
import { localCalendarDate, pipelineDropPosition } from "./utils";

export function formatMoney(value: number) {
  return `USD ${Math.round(value).toLocaleString("en-US")}`;
}

export function matchesSearch(value: string, search: string) {
  return value.toLowerCase().includes(search.trim().toLowerCase());
}

describe("frontend formatting and search", () => {
  it("formats whole-dollar currency", () => {
    expect(formatMoney(84250)).toBe("USD 84,250");
  });

  it("matches case-insensitive trimmed search", () => {
    expect(matchesSearch("Apex Labs", " apex")).toBe(true);
  });
});

describe("local dates and pipeline positions", () => {
  it("formats the local calendar date without converting it to UTC", () => {
    const localDate = new Date(2026, 11, 24, 23, 30);
    expect(localCalendarDate(localDate)).toBe("2026-12-24");
  });

  it("places a dragged card before or after the target card", () => {
    const cards = [{ id: 1 }, { id: 2 }, { id: 3 }];

    expect(pipelineDropPosition(cards, 1, 2, 40, 50)).toBe(0);
    expect(pipelineDropPosition(cards, 1, 2, 60, 50)).toBe(1);
  });

  it("calculates positions after removing the dragged card", () => {
    const cards = [{ id: 1 }, { id: 2 }, { id: 3 }];

    expect(pipelineDropPosition(cards, 3, 1, 60, 50)).toBe(1);
    expect(pipelineDropPosition(cards, 2)).toBe(2);
  });
});
