import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import App from "./App";
import { localCalendarDate } from "./utils";

function jsonResponse(body: unknown) {
  return {
    ok: true,
    json: async () => body,
  };
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request) => {
      const path =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.pathname
            : input.url;
      if (path.endsWith("/dashboard")) {
        return jsonResponse({
          current_month: "December",
          monthly_revenue: [0, 0, 0, 0, 0, 0],
          monthly_won_counts: [0, 0, 0, 0, 0, 0],
          months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          won_revenue: 186000,
          won_deals: 14,
          open_pipeline_value: 412000,
          weighted_pipeline_value: 224000,
          late_deals: 3,
          funnel: {
            New: 10,
            Qualified: 20,
            Proposal: 30,
            Negotiation: 40,
            Won: 50,
            Lost: 0,
          },
          followups: [
            {
              id: 1,
              type: "Call",
              description: "Renewal check-in",
              happened_at: "2026-12-20T12:00:00Z",
              follow_up_date: localCalendarDate(),
              done: false,
              contact_id: 1,
            },
          ],
        });
      }
      if (path.includes("/organizations/1")) {
        return jsonResponse({
          id: 1,
          name: "Apex Labs",
          industry: "Software",
          contacts: [],
          deals: [],
        });
      }
      if (path.includes("delete-preview")) {
        return jsonResponse({
          name: "Apex Labs",
          counts: { contacts: 1, deals: 1, activities: 2 },
        });
      }
      if (path.includes("/contacts/1")) {
        return jsonResponse({
          id: 1,
          name: "Morgan Lee",
          status: "Customer",
          organization: { id: 1, name: "Apex Labs" },
          deals: [],
          timeline: [],
        });
      }
      if (path.includes("/deals/1")) {
        return jsonResponse({
          id: 1,
          name: "Platform Renewal",
          organization_id: 1,
          stage: "Proposal",
          value: 50000,
          probability: 50,
          expected_close_date: "2026-12-31",
          position: 0,
          organization: { id: 1, name: "Apex Labs" },
          timeline: [],
        });
      }
      if (path.includes("/organizations")) {
        return jsonResponse([
          { id: 1, name: "Apex Labs", industry: "Software" },
        ]);
      }
      if (path.includes("/contacts")) {
        return jsonResponse([
          {
            id: 1,
            name: "Morgan Lee",
            organization_id: 1,
            status: "Customer",
          },
        ]);
      }
      if (path.includes("/deals")) {
        return jsonResponse([
          {
            id: 1,
            name: "Platform Renewal",
            organization_id: 1,
            organization_name: "Apex Labs",
            stage: "Proposal",
            value: 50000,
            probability: 50,
            expected_close_date: "2026-12-31",
            position: 0,
          },
        ]);
      }
      if (path.includes("/pipeline")) {
        return jsonResponse([
          {
            stage: "New",
            open_value: 10000,
            weighted_value: 1000,
            cards: [],
          },
          {
            stage: "Proposal",
            open_value: 50000,
            weighted_value: 25000,
            cards: [
              {
                id: 1,
                name: "Platform Renewal",
                organization_id: 1,
                organization_name: "Apex Labs",
                stage: "Proposal",
                value: 50000,
                probability: 50,
                expected_close_date: "2026-12-31",
                position: 0,
              },
            ],
          },
        ]);
      }
      if (path.includes("/activities")) {
        return jsonResponse([]);
      }
      return jsonResponse([]);
    }),
  );
});

describe("dashboard", () => {
  it("shows the weighted pipeline and supporting monthly figures", async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText("December sales")).toBeInTheDocument();
    expect(screen.getByText("Weighted pipeline")).toBeInTheDocument();
    expect(screen.getByText("Revenue won")).toBeInTheDocument();
  });

  it("keeps a follow-up due today upcoming", async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    const followup = await screen.findByText("Renewal check-in");
    expect(followup.closest(".follow")).toHaveClass("upcoming");
  });
});

describe("application routes", () => {
  it.each([
    ["/organizations", "Organizations"],
    ["/contacts", "Contacts"],
    ["/deals", "Deals"],
    ["/pipeline", "Pipeline"],
  ])("renders %s", async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });

  it.each([
    ["/organizations/1", "Apex Labs"],
    ["/contacts/1", "Morgan Lee"],
    ["/deals/1", "Platform Renewal"],
  ])("renders the detail route %s", async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });
});

describe("theme", () => {
  it("defaults to light mode and toggles persistently", async () => {
    const user = userEvent.setup();
    const first = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText("December sales");
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme", "light"),
    );
    expect(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    );
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme", "dark"),
    );
    expect(window.localStorage.getItem("accountable-theme")).toBe("dark");

    await user.click(
      screen.getByRole("button", { name: "Switch to light mode" }),
    );
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme", "light"),
    );
    expect(window.localStorage.getItem("accountable-theme")).toBe("light");

    await user.click(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    );
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme", "dark"),
    );
    expect(window.localStorage.getItem("accountable-theme")).toBe("dark");

    first.unmount();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    await screen.findByText("December sales");
    await waitFor(() =>
      expect(document.documentElement).toHaveAttribute("data-theme", "dark"),
    );
    expect(
      screen.getByRole("button", { name: "Switch to light mode" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["/organizations", "Organizations"],
    ["/contacts", "Contacts"],
    ["/deals", "Deals"],
    ["/pipeline", "Pipeline"],
  ])("shows the theme toggle on %s", async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["/organizations/1", "Apex Labs"],
    ["/contacts/1", "Morgan Lee"],
    ["/deals/1", "Platform Renewal"],
  ])("shows the theme toggle on detail route %s", async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Switch to dark mode" }),
    ).toBeInTheDocument();
  });
});

describe("record actions", () => {
  it("opens and submits the organization form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/organizations"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Add organization" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Add organization" }),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Name/), "Northstar Works");
    await user.click(screen.getByRole("button", { name: "Save organization" }));
  });

  it("opens and submits the contact form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/contacts"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Add contact" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Add contact" }),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Name/), "Sam Taylor");
    await user.click(screen.getByRole("button", { name: "Save contact" }));
  });

  it("opens and submits the deal form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/deals"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole("button", { name: "Add deal" }));
    expect(
      await screen.findByRole("heading", { name: "Add deal" }),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Deal name/), "New partnership");
    await user.selectOptions(screen.getByLabelText(/Organization/), "1");
    await user.type(screen.getByLabelText(/Expected close date/), "2026-12-31");
    await user.click(screen.getByRole("button", { name: "Save deal" }));
  });

  it("logs an activity from a contact detail", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/contacts/1"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Log activity" }),
    );
    await user.type(
      screen.getByLabelText(/Description/),
      "Discussed the renewal.",
    );
    await user.click(screen.getByRole("button", { name: "Save activity" }));
  });

  it("marks a dashboard follow-up done", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole("button", { name: "Done" }));
  });

  it("opens the pipeline add-deal form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/pipeline"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      (await screen.findAllByRole("button", { name: "Add deal" }))[0],
    );
    expect(
      await screen.findByRole("heading", { name: "Add deal" }),
    ).toBeInTheDocument();
  });

  it("edits an organization", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/organizations"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Edit Apex Labs" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Edit organization" }),
    ).toBeInTheDocument();
  });

  it("opens an organization delete confirmation", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/organizations"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Delete Apex Labs" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Delete organization" }),
    ).toBeInTheDocument();
  });

  it("logs an activity from a deal detail", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/deals/1"]}>
        <App />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Log activity" }),
    );
    await user.type(screen.getByLabelText(/Description/), "Sent the proposal.");
    await user.click(screen.getByRole("button", { name: "Save activity" }));
  });
});
