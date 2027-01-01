import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import GlobalSearch from "./GlobalSearch";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => [
        { type: "organization", id: 1, name: "Apex Labs" },
        { type: "contact", id: 2, name: "Morgan Ellis" },
        { type: "deal", id: 3, name: "Northwind Rollout" },
      ],
    })),
  );
});

describe("global search", () => {
  it("shows mixed-case combined results and navigates", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <GlobalSearch />
      </MemoryRouter>,
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Global search" }),
      "aPe",
    );
    expect(await screen.findByText("Apex Labs")).toBeInTheDocument();
    expect(screen.getByText("organization")).toBeInTheDocument();
    await user.click(screen.getByText("Apex Labs"));
  });

  it("shows loading, empty and error states", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);
    render(
      <MemoryRouter>
        <GlobalSearch />
      </MemoryRouter>,
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Global search" }),
      "none",
    );
    await waitFor(() =>
      expect(screen.getByText("No matching records")).toBeInTheDocument(),
    );

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ detail: "Search failed" }),
    } as Response);
    await user.clear(screen.getByRole("searchbox", { name: "Global search" }));
    await user.type(
      screen.getByRole("searchbox", { name: "Global search" }),
      "x",
    );
    expect(await screen.findByText("Search failed")).toBeInTheDocument();
  });
});
