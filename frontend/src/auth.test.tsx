import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider, SignInScreen, useAuth } from "./auth";

function SignedInProbe() {
  const { user, signOut } = useAuth();
  return (
    <div>
      <span>{user?.name}</span>
      <button onClick={() => void signOut()}>Sign out</button>
    </div>
  );
}

describe("test auth fixture", () => {
  it("starts signed in and signs out to the sign-in screen", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignedInProbe />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText("Test User")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(screen.queryByText("Test User")).not.toBeInTheDocument();
  });

  it("renders a sign-in form when signed out", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignInScreen />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Sign in to Accountable" }),
    ).toBeInTheDocument();
  });
});
