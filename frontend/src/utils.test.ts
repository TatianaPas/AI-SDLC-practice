import { describe, expect, it } from "vitest";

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
