import { useEffect, useRef, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useAuth } from "./auth";
import { useTheme, type ThemeChoice } from "./theme";

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const { choice, setChoice } = useTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function outside(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, []);

  const initials =
    user?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") ?? "U";

  function selectTheme(next: ThemeChoice) {
    setChoice(next);
  }

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        type="button"
        className="initials-button"
        aria-label="Open user menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {initials}
      </button>
      {open && (
        <div className="user-menu-panel" role="menu">
          <p className="user-menu-name">{user?.name ?? "User"}</p>
          <div className="theme-options" aria-label="Theme">
            {(
              [
                ["light", "Light", Sun],
                ["dark", "Dark", Moon],
                ["system", "System", Monitor],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                type="button"
                role="menuitemradio"
                aria-checked={choice === value}
                className={choice === value ? "selected" : ""}
                key={value}
                onClick={() => selectTheme(value)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="sign-out-button"
            role="menuitem"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
