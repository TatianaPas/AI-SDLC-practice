import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach } from "vitest";
import { AuthProvider } from "./auth";
import UserMenu from "./UserMenu";
import { getStoredThemeChoice } from "./theme";

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("user menu and theme", () => {
  it("shows initials and offers theme choices and sign-out", async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <UserMenu />
      </AuthProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Open user menu" }),
    ).toHaveTextContent("TU");
    await user.click(screen.getByRole("button", { name: "Open user menu" }));
    expect(
      screen.getByRole("menuitemradio", { name: "Light" }),
    ).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await user.click(screen.getByRole("menuitemradio", { name: "System" }));
    expect(getStoredThemeChoice()).toBe("system");
  });

  it("signs out", async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <UserMenu />
      </AuthProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Open user menu" }));
    await user.click(screen.getByRole("menuitem", { name: "Sign out" }));
  });
});
