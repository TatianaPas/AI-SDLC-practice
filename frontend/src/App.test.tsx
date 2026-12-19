import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import App from "./App";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({
    ok: true,
    json: async () => ({
      current_month: "December",
      monthly_revenue: [0, 0, 0, 0, 0, 0],
      monthly_won_counts: [0, 0, 0, 0, 0, 0],
      months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      won_revenue: 186000,
      won_deals: 14,
      open_pipeline_value: 412000,
      weighted_pipeline_value: 224000,
      late_deals: 3,
      funnel: { New: 10, Qualified: 20, Proposal: 30, Negotiation: 40, Won: 50, Lost: 0 },
      followups: [],
    }),
  })));
});

describe("dashboard", () => {
  it("shows the weighted pipeline and supporting monthly figures", async () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(await screen.findByText("December sales")).toBeInTheDocument();
    expect(screen.getByText("Weighted pipeline")).toBeInTheDocument();
    expect(screen.getByText("Revenue won")).toBeInTheDocument();
  });
});
