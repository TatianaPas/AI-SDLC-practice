import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createClient,
  type Session,
  type SupabaseClient,
} from "@supabase/supabase-js";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
};

type AuthContextValue = {
  session: Session | null;
  user: AuthenticatedUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const testMode =
  import.meta.env.MODE === "test" ||
  import.meta.env.VITE_ACCOUNTABLE_TEST_AUTH === "1";

let supabase: SupabaseClient | null = null;
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!testMode && supabaseUrl && publishableKey) {
  supabase = createClient(supabaseUrl, publishableKey);
}

let testSession: Session | null = null;
let accessToken: string | null = testMode ? "test-token" : null;
if (testMode) {
  testSession = {
    access_token: "test-token",
    refresh_token: "test-refresh",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: "test-user",
      email: "test@example.com",
      user_metadata: { name: "Test User" },
      app_metadata: {},
      aud: "authenticated",
      created_at: new Date().toISOString(),
    },
  };
}

export function getAccessToken(): string | null {
  return accessToken;
}

export async function signOutSession(): Promise<void> {
  if (testMode) {
    testSession = null;
    accessToken = null;
    return;
  }
  await supabase?.auth.signOut();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(testSession);
  const [loading, setLoading] = useState(!testMode);

  useEffect(() => {
    if (testMode) return;
    if (!supabase) {
      setLoading(false);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      accessToken = data.session?.access_token ?? null;
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      accessToken = nextSession?.access_token ?? null;
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user
      ? {
          id: session.user.id,
          email: session.user.email ?? "",
          name:
            (session.user.user_metadata?.name as string | undefined) ??
            session.user.email ??
            "User",
        }
      : null;
    return {
      session,
      user,
      loading,
      signIn: async (email, password) => {
        if (!supabase) throw new Error("Supabase is not configured");
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      },
      signOut: async () => {
        if (testMode) {
          testSession = null;
          accessToken = null;
          setSession(null);
          return;
        }
        await supabase?.auth.signOut();
      },
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context) return context;
  if (testMode) {
    return {
      session: testSession,
      user: testSession
        ? { id: "test-user", email: "test@example.com", name: "Test User" }
        : null,
      loading: false,
      signIn: async () => {},
      signOut: async () => {},
    };
  }
  throw new Error("useAuth must be used within AuthProvider");
}

export function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await signIn(email, password);
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : "Could not sign in",
      );
    }
  }

  return (
    <main className="sign-in-screen">
      <form className="sign-in-card" onSubmit={submit}>
        <span className="brand-mark">A</span>
        <h1>Sign in to Accountable</h1>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button className="primary-button" type="submit">
          Sign in
        </button>
      </form>
    </main>
  );
}
