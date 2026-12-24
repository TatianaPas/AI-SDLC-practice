import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  Building2,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  LayoutDashboard,
  Pencil,
  Plus,
  Moon,
  Sun,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  closestCorners,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "./api";
import { localCalendarDate, pipelineDropPosition } from "./utils";
import type {
  Activity,
  Contact,
  ContactDetail,
  DashboardData,
  Deal,
  DealDetail,
  DeletePreview,
  Organization,
  PipelineColumn,
  TimelineItem,
} from "./types";

const STAGES = [
  "New",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
] as const;

type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "accountable-theme";

function initialTheme(): ThemeMode {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: ThemeMode;
  onToggle: () => void;
}) {
  const darkMode = theme === "dark";
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      {darkMode ? <Sun size={16} /> : <Moon size={16} />}
      <span>{darkMode ? "Light" : "Dark"}</span>
    </button>
  );
}

type ThemeProps = {
  theme: ThemeMode;
  onToggle: () => void;
};

function money(value: number) {
  return `USD ${Math.round(value).toLocaleString("en-US")}`;
}

function shortMoney(value: number) {
  if (value >= 1000) return `USD ${Math.round(value / 1000)}k`;
  return money(value);
}

function localDate(value?: string) {
  if (!value) return "";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function localTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function localDateInputValue(value?: string) {
  if (value) return value.slice(0, 10);
  return localCalendarDate();
}

function localDateTimeInputValue(value?: string) {
  if (value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
  }
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>(
      "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href]",
    );
    focusable?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const elements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href]",
        ),
      );
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      previousFocus?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="modal-head">
          <h2 id="dialog-title">{title}</h2>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="error-state" role="alert">
      <strong>Could not load this view</strong>
      <span>{message}</span>
      {retry && (
        <button className="secondary-button" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}

function ConfirmDelete({
  name,
  kind,
  preview,
  onCancel,
  onConfirm,
}: {
  name: string;
  kind: string;
  preview: { name: string; counts: Record<string, number> } | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const counts = preview?.counts
    ? Object.entries(preview.counts)
        .filter(([, count]) => count > 0)
        .map(([key, count]) => `${count} ${key}`)
        .join(", ")
    : "";
  return (
    <Modal title={`Delete ${kind}`} onClose={onCancel}>
      <p>
        Delete <strong>{name}</strong>?
        {counts
          ? ` This also deletes ${counts}.`
          : " It has no linked records."}
      </p>
      <div className="modal-actions">
        <button className="secondary-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="danger-button" type="button" onClick={onConfirm}>
          Delete {kind}
        </button>
      </div>
    </Modal>
  );
}

function App() {
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Theme state still applies when browser storage is unavailable.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, []);

  return (
    <div className="shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="Accountable dashboard">
          <span className="brand-mark">A</span>
          <span>Accountable</span>
        </NavLink>
        <nav aria-label="Primary navigation">
          <NavLink to="/" end>
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>
          <NavLink to="/organizations">
            <Building2 size={17} />
            Organizations
          </NavLink>
          <NavLink to="/contacts">
            <UserRound size={17} />
            Contacts
          </NavLink>
          <NavLink to="/deals">
            <CircleDollarSign size={17} />
            Deals
          </NavLink>
          <NavLink to="/pipeline">
            <CalendarClock size={17} />
            Pipeline
          </NavLink>
        </nav>
      </aside>
      <main className="workspace">
        <Routes>
          <Route
            path="/"
            element={<Dashboard theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/organizations"
            element={<OrganizationsPage theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/organizations/:id"
            element={
              <OrganizationDetail theme={theme} onToggle={toggleTheme} />
            }
          />
          <Route
            path="/contacts"
            element={<ContactsPage theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/contacts/:id"
            element={<ContactDetail theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/deals"
            element={<DealsPage theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/deals/:id"
            element={<DealDetail theme={theme} onToggle={toggleTheme} />}
          />
          <Route
            path="/pipeline"
            element={<PipelinePage theme={theme} onToggle={toggleTheme} />}
          />
        </Routes>
      </main>
    </div>
  );
}

function Dashboard({ theme, onToggle }: ThemeProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const load = () => {
    setError("");
    api<DashboardData>("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  };
  const markFollowupDone = async (item: Activity) => {
    try {
      await api(`/activities/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          type: item.type,
          contact_id: item.contact_id || null,
          deal_id: item.deal_id || null,
          description: item.description,
          happened_at: item.happened_at,
          follow_up_date: item.follow_up_date || null,
          done: true,
        }),
      });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    void load();
  }, []);
  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="loading">Loading dashboard...</div>;

  const chartData = data.months.map((month: string, index: number) => ({
    month,
    revenue: data.monthly_revenue[index],
    deals: data.monthly_won_counts[index],
  }));
  const funnelData = Object.entries(data.funnel).map(([stage, value]) => ({
    stage,
    value,
  }));
  const now = new Date();
  const periodEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();
  const periodMonth = now.toLocaleDateString("en-US", { month: "short" });

  return (
    <>
      <header className="page-header">
        <div>
          <h1>{data.current_month} sales</h1>
          <p className="period">
            Monthly overview · 1-{periodEnd} {periodMonth}
          </p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => navigate("/pipeline")}
          >
            <Plus size={16} />
            Add deal
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <div className="hero-label">Weighted pipeline</div>
          <div className="hero-value">
            {shortMoney(data.weighted_pipeline_value)}
          </div>
          <div className="hero-meta">
            {Math.round(
              data.open_pipeline_value
                ? (data.weighted_pipeline_value / data.open_pipeline_value) *
                    100
                : 0,
            )}
            % of {shortMoney(data.open_pipeline_value)} open pipeline
          </div>
        </div>
        <div className="hero-right">
          <div>
            <span>Revenue won</span>
            <strong>{shortMoney(data.won_revenue)}</strong>
          </div>
          <div>
            <span>Deals won</span>
            <strong>{data.won_deals}</strong>
          </div>
          <div>
            <span>Late deals</span>
            <strong className="late-number">{data.late_deals}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <h2>Won by month</h2>
          <p>Revenue and deal count</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={chartData}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)" }}
              />
              <YAxis yAxisId="revenue" hide />
              <YAxis yAxisId="deals" orientation="right" hide />
              <Tooltip
                contentStyle={{
                  background: "var(--panel)",
                  border: "0",
                  borderRadius: "8px",
                  color: "var(--ink)",
                }}
                formatter={(value, name) => {
                  if (name === "deals") {
                    const count = Number(value);
                    return [
                      `${count} ${count === 1 ? "deal" : "deals"}`,
                      "Won deals",
                    ];
                  }
                  return [money(Number(value)), "Revenue"];
                }}
              />
              <Bar
                yAxisId="revenue"
                dataKey="revenue"
                fill="var(--green)"
                radius={[5, 5, 1, 1]}
              />
              <Bar
                yAxisId="deals"
                dataKey="deals"
                fill="var(--marigold)"
                radius={[5, 5, 1, 1]}
              />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-panel">
          <h2>Revenue trend</h2>
          <p>Last six months</p>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={chartData}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)" }}
              />
              <YAxis
                tick={false}
                tickLine={false}
                axisLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--panel)",
                  border: "0",
                  borderRadius: "8px",
                  color: "var(--ink)",
                }}
                formatter={(value) => money(Number(value))}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--blue)"
                strokeWidth={4}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="panel follow-panel">
          <h2>Follow-ups</h2>
          <p>Upcoming and overdue</p>
          <div className="follow-list">
            {data.followups.length === 0 && (
              <div className="empty-inline">No unfinished follow-ups.</div>
            )}
            {data.followups.slice(0, 6).map((item: Activity) => {
              const overdue = item.follow_up_date! < localCalendarDate();
              return (
                <div
                  className={`follow ${overdue ? "overdue" : "upcoming"}`}
                  key={item.id}
                >
                  <span className="follow-dot" />
                  <div>
                    <strong>{item.description}</strong>
                    <span>
                      {overdue ? "Overdue" : "Upcoming"} ·{" "}
                      {localDate(item.follow_up_date)}
                    </span>
                  </div>
                  <button
                    className="follow-done"
                    type="button"
                    onClick={() => void markFollowupDone(item)}
                  >
                    Done
                  </button>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel funnel-panel">
          <h2>Pipeline funnel</h2>
          <p>Value currently at each stage</p>
          <div className="funnel">
            {funnelData.map((item) => (
              <div className="funnel-row" key={item.stage}>
                <span>{item.stage}</span>
                <strong>{shortMoney(Number(item.value))}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}

function TableToolbar({
  search,
  setSearch,
  action,
  count,
  status,
  setStatus,
}: {
  search: string;
  setSearch: (value: string) => void;
  action: string;
  count: number;
  status?: string;
  setStatus?: (value: string) => void;
}) {
  return (
    <div className="toolbar">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={`Search ${action.toLowerCase().replace("add ", "")}...`}
        aria-label={`Search ${action}`}
      />
      {setStatus && (
        <select
          value={status || ""}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option>Lead</option>
          <option>Qualified</option>
          <option>Customer</option>
        </select>
      )}
      <span>{count} records</span>
    </div>
  );
}

function OrganizationsPage({ theme, onToggle }: ThemeProps) {
  const [rows, setRows] = useState<Organization[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [editing, setEditing] = useState<Organization | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteRow, setDeleteRow] = useState<Organization | null>(null);
  const [preview, setPreview] = useState<DeletePreview | null>(null);
  const navigate = useNavigate();
  const load = useCallback(
    () =>
      api<Organization[]>(`/organizations?search=${encodeURIComponent(search)}`)
        .then(setRows)
        .catch((e) => setError(e.message)),
    [search],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
      ),
    [rows, sortAsc],
  );

  const openDelete = async (row: Organization) => {
    setDeleteRow(row);
    try {
      setPreview(
        await api<DeletePreview>(`/organizations/${row.id}/delete-preview`),
      );
    } catch {
      setPreview(null);
    }
  };
  const confirmDelete = async () => {
    if (!deleteRow) return;
    try {
      await api(`/organizations/${deleteRow.id}`, { method: "DELETE" });
      setDeleteRow(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Organizations</h1>
          <p className="period">Companies in your pipeline</p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add organization
          </button>
        </div>
      </header>
      {error && <ErrorState message={error} retry={load} />}
      <TableToolbar
        search={search}
        setSearch={setSearch}
        action="organizations"
        count={sorted.length}
      />
      <div className="table-wrap">
        {sorted.length === 0 ? (
          <div className="empty-state">
            <strong>No organizations found</strong>
            <p>Add an organization to start a relationship.</p>
            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              Add organization
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSortAsc(!sortAsc)}
                  >
                    Organization <ChevronRight size={12} />
                  </button>
                </th>
                <th>Industry</th>
                <th>Website</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id}>
                  <td>
                    <button
                      className="record-link"
                      onClick={() => navigate(`/organizations/${row.id}`)}
                    >
                      {row.name}
                    </button>
                  </td>
                  <td>{row.industry || "-"}</td>
                  <td>
                    {row.website ? (
                      <a href={row.website} target="_blank" rel="noreferrer">
                        Website
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="row-actions">
                    <button
                      className="icon-button"
                      aria-label={`Edit ${row.name}`}
                      onClick={() => {
                        setEditing(row);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="icon-button danger"
                      aria-label={`Delete ${row.name}`}
                      onClick={() => openDelete(row)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showForm && (
        <OrganizationForm
          row={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
      {deleteRow && (
        <ConfirmDelete
          name={deleteRow.name}
          kind="organization"
          preview={preview}
          onCancel={() => setDeleteRow(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

function OrganizationForm({
  row,
  onClose,
  onSaved,
}: {
  row: Organization | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: row?.name || "",
    website: row?.website || "",
    industry: row?.industry || "",
    notes: row?.notes || "",
  });
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api(row ? `/organizations/${row.id}` : "/organizations", {
        method: row ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <Modal
      title={row ? "Edit organization" : "Add organization"}
      onClose={onClose}
    >
      <form className="record-form" onSubmit={submit}>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Name <span aria-hidden="true">*</span>
          <input
            required
            maxLength={120}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label>
          Website
          <input
            type="url"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="https://example.com"
          />
        </label>
        <label>
          Industry
          <input
            maxLength={80}
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />
        </label>
        <label>
          Notes
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {row ? "Save changes" : "Save organization"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ContactsPage({ theme, onToggle }: ThemeProps) {
  const [rows, setRows] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Contact | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteRow, setDeleteRow] = useState<Contact | null>(null);
  const [preview, setPreview] = useState<DeletePreview | null>(null);
  const navigate = useNavigate();
  const load = useCallback(
    () =>
      api<Contact[]>(
        `/contacts?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`,
      )
        .then(setRows)
        .catch((e) => setError(e.message)),
    [search, status],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const openDelete = async (row: Contact) => {
    setDeleteRow(row);
    setPreview(
      await api<DeletePreview>(`/contacts/${row.id}/delete-preview`).catch(
        () => null,
      ),
    );
  };
  const confirmDelete = async () => {
    if (!deleteRow) return;
    try {
      await api(`/contacts/${deleteRow.id}`, { method: "DELETE" });
      setDeleteRow(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
      ),
    [rows, sortAsc],
  );
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Contacts</h1>
          <p className="period">People and customer status</p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add contact
          </button>
        </div>
      </header>
      {error && <ErrorState message={error} retry={load} />}
      <TableToolbar
        search={search}
        setSearch={setSearch}
        action="contacts"
        count={sorted.length}
        status={status}
        setStatus={setStatus}
      />
      <div className="table-wrap">
        {sorted.length === 0 ? (
          <div className="empty-state">
            <strong>No contacts found</strong>
            <p>Add a lead or customer to begin a relationship.</p>
            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              Add contact
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSortAsc(!sortAsc)}
                  >
                    Contact <ChevronRight size={12} />
                  </button>
                </th>
                <th>Organization</th>
                <th>Status</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id}>
                  <td>
                    <button
                      className="record-link"
                      onClick={() => navigate(`/contacts/${row.id}`)}
                    >
                      {row.name}
                    </button>
                  </td>
                  <td>{row.organization_name || "-"}</td>
                  <td>
                    <span
                      className={`status status-${row.status.toLowerCase()}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button
                      className="icon-button"
                      aria-label={`Edit ${row.name}`}
                      onClick={() => {
                        setEditing(row);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="icon-button danger"
                      aria-label={`Delete ${row.name}`}
                      onClick={() => openDelete(row)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showForm && (
        <ContactForm
          row={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
      {deleteRow && (
        <ConfirmDelete
          name={deleteRow.name}
          kind="contact"
          preview={preview}
          onCancel={() => setDeleteRow(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  job_title: string;
  organization_id: string;
  status: Contact["status"];
};

function createContactForm(row: Contact | null): ContactFormValues {
  return {
    name: row?.name || "",
    email: row?.email || "",
    phone: row?.phone || "",
    job_title: row?.job_title || "",
    organization_id: row?.organization_id ? String(row.organization_id) : "",
    status: row?.status || "Lead",
  };
}

function createContactPayload(form: ContactFormValues) {
  return {
    ...form,
    organization_id: form.organization_id ? Number(form.organization_id) : null,
  };
}

function contactFormTitle(row: Contact | null) {
  return row ? "Edit contact" : "Add contact";
}

function contactSubmitLabel(row: Contact | null) {
  return row ? "Save changes" : "Save contact";
}

function ContactForm({
  row,
  onClose,
  onSaved,
}: {
  row: Contact | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [form, setForm] = useState<ContactFormValues>(() =>
    createContactForm(row),
  );
  const [error, setError] = useState("");
  useEffect(() => {
    api<Organization[]>("/organizations")
      .then(setOrganizations)
      .catch(() => setOrganizations([]));
  }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api(row ? `/contacts/${row.id}` : "/contacts", {
        method: row ? "PUT" : "POST",
        body: JSON.stringify({
          ...createContactPayload(form),
        }),
      });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <Modal title={contactFormTitle(row)} onClose={onClose}>
      <form className="record-form" onSubmit={submit}>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Name <span>*</span>
          <input
            required
            maxLength={120}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Phone
          <input
            maxLength={40}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </label>
        <label>
          Job title
          <input
            maxLength={120}
            value={form.job_title}
            onChange={(e) => setForm({ ...form, job_title: e.target.value })}
          />
        </label>
        <label>
          Organization
          <select
            value={form.organization_id}
            onChange={(e) =>
              setForm({ ...form, organization_id: e.target.value })
            }
          >
            <option value="">None</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status <span>*</span>
          <select
            required
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as Contact["status"] })
            }
          >
            <option>Lead</option>
            <option>Qualified</option>
            <option>Customer</option>
          </select>
        </label>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {contactSubmitLabel(row)}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DealsPage({ theme, onToggle }: ThemeProps) {
  const [rows, setRows] = useState<Deal[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Deal | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteRow, setDeleteRow] = useState<Deal | null>(null);
  const [preview, setPreview] = useState<DeletePreview | null>(null);
  const navigate = useNavigate();
  const load = useCallback(
    () =>
      api<Deal[]>(`/deals?search=${encodeURIComponent(search)}&sort=${sort}`)
        .then(setRows)
        .catch((e) => setError(e.message)),
    [search, sort],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const openDelete = async (row: Deal) => {
    setDeleteRow(row);
    setPreview(
      await api<DeletePreview>(`/deals/${row.id}/delete-preview`).catch(
        () => null,
      ),
    );
  };
  const confirmDelete = async () => {
    if (!deleteRow) return;
    try {
      await api(`/deals/${deleteRow.id}`, { method: "DELETE" });
      setDeleteRow(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Deals</h1>
          <p className="period">Sales opportunities</p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add deal
          </button>
        </div>
      </header>
      {error && <ErrorState message={error} retry={load} />}
      <TableToolbar
        search={search}
        setSearch={setSearch}
        action="deals"
        count={rows.length}
      />
      <div className="table-wrap">
        {rows.length === 0 ? (
          <div className="empty-state">
            <strong>No deals found</strong>
            <p>Add a deal to track an opportunity.</p>
            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              Add deal
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSort("name")}
                  >
                    Deal
                  </button>
                </th>
                <th>Organization</th>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSort("stage")}
                  >
                    Stage
                  </button>
                </th>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSort("value")}
                  >
                    Value
                  </button>
                </th>
                <th>
                  <button
                    className="sort-button"
                    onClick={() => setSort("close_date")}
                  >
                    Close date
                  </button>
                </th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <button
                      className="record-link"
                      onClick={() => navigate(`/deals/${row.id}`)}
                    >
                      {row.name}
                    </button>
                    {row.late && <span className="late-label">Late</span>}
                  </td>
                  <td>{row.organization_name || "-"}</td>
                  <td>{row.stage}</td>
                  <td className="mono">{money(row.value)}</td>
                  <td>{localDate(row.expected_close_date)}</td>
                  <td className="row-actions">
                    <button
                      className="icon-button"
                      aria-label={`Edit ${row.name}`}
                      onClick={() => {
                        setEditing(row);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="icon-button danger"
                      aria-label={`Delete ${row.name}`}
                      onClick={() => openDelete(row)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showForm && (
        <DealForm
          row={editing}
          initialStage="New"
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
      {deleteRow && (
        <ConfirmDelete
          name={deleteRow.name}
          kind="deal"
          preview={preview}
          onCancel={() => setDeleteRow(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

const STAGE_PROBABILITY: Record<string, number> = {
  New: 10,
  Qualified: 25,
  Proposal: 50,
  Negotiation: 75,
  Won: 100,
  Lost: 0,
};

type DealFormValues = {
  name: string;
  organization_id: string;
  contact_id: string;
  stage: (typeof STAGES)[number];
  value: string;
  probability: string;
  expected_close_date: string;
  actual_close_date: string;
};

function createDealForm(
  row: Deal | null,
  initialStage: (typeof STAGES)[number],
): DealFormValues {
  return {
    name: row?.name || "",
    organization_id: row?.organization_id ? String(row.organization_id) : "",
    contact_id: row?.contact_id ? String(row.contact_id) : "",
    stage: row?.stage || initialStage,
    value: row?.value ? String(row.value) : "0",
    probability: row
      ? String(row.probability)
      : String(STAGE_PROBABILITY[initialStage]),
    expected_close_date: localDateInputValue(row?.expected_close_date),
    actual_close_date: row?.actual_close_date || "",
  };
}

function createDealPayload(form: DealFormValues) {
  return {
    ...form,
    organization_id: Number(form.organization_id),
    contact_id: form.contact_id ? Number(form.contact_id) : null,
    value: Number(form.value),
    probability: Number(form.probability),
    actual_close_date:
      form.stage === "Won" && form.actual_close_date
        ? form.actual_close_date
        : null,
  };
}

function changeDealStage(
  row: Deal | null,
  stage: (typeof STAGES)[number],
): { stage: (typeof STAGES)[number]; probability: string } {
  return {
    stage,
    probability:
      row && row.stage === stage
        ? String(row.probability)
        : String(STAGE_PROBABILITY[stage]),
  };
}

function dealFormTitle(row: Deal | null) {
  return row ? "Edit deal" : "Add deal";
}

function dealSubmitLabel(row: Deal | null) {
  return row ? "Save changes" : "Save deal";
}

function DealForm({
  row,
  initialStage = "New",
  onClose,
  onSaved,
}: {
  row: Deal | null;
  initialStage?: (typeof STAGES)[number];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [form, setForm] = useState<DealFormValues>(() =>
    createDealForm(row, initialStage),
  );
  const [error, setError] = useState("");
  useEffect(() => {
    api<Organization[]>("/organizations")
      .then(setOrganizations)
      .catch(() => setOrganizations([]));
  }, []);
  useEffect(() => {
    if (form.organization_id)
      api<Contact[]>(`/contacts?search=&status=`)
        .then((all) =>
          setContacts(
            all.filter(
              (contact) =>
                contact.organization_id === Number(form.organization_id),
            ),
          ),
        )
        .catch(() => setContacts([]));
    else setContacts([]);
  }, [form.organization_id]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api(row ? `/deals/${row.id}` : "/deals", {
        method: row ? "PUT" : "POST",
        body: JSON.stringify({
          ...createDealPayload(form),
        }),
      });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const changeStage = (stage: string) => {
    const change = changeDealStage(row, stage as (typeof STAGES)[number]);
    setForm((current) => ({
      ...current,
      stage: change.stage,
      probability: change.probability,
    }));
  };
  return (
    <Modal title={dealFormTitle(row)} onClose={onClose}>
      <form className="record-form" onSubmit={submit}>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Deal name <span>*</span>
          <input
            required
            maxLength={120}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label>
          Organization <span>*</span>
          <select
            required
            value={form.organization_id}
            onChange={(e) =>
              setForm({
                ...form,
                organization_id: e.target.value,
                contact_id: "",
              })
            }
          >
            <option value="">Select organization</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Main contact
          <select
            value={form.contact_id}
            onChange={(e) => setForm({ ...form, contact_id: e.target.value })}
          >
            <option value="">None</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.name}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label>
            Stage <span>*</span>
            <select
              value={form.stage}
              onChange={(e) => changeStage(e.target.value)}
            >
              {STAGES.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </label>
          <label>
            Probability <span>*</span>
            <input
              type="number"
              min="0"
              max="100"
              required
              value={form.probability}
              onChange={(e) =>
                setForm({ ...form, probability: e.target.value })
              }
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Value (USD) <span>*</span>
            <input
              type="number"
              min="0"
              required
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
          </label>
          <label>
            Expected close date <span>*</span>
            <input
              type="date"
              required
              value={form.expected_close_date}
              onChange={(e) =>
                setForm({ ...form, expected_close_date: e.target.value })
              }
            />
          </label>
        </div>
        {form.stage === "Won" && (
          <label>
            Actual close date
            <input
              type="date"
              value={form.actual_close_date}
              onChange={(e) =>
                setForm({ ...form, actual_close_date: e.target.value })
              }
            />
          </label>
        )}
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {dealSubmitLabel(row)}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ActivityForm({
  dealId,
  contactId,
  row,
  onClose,
  onSaved,
}: {
  dealId?: number;
  contactId?: number;
  row?: Activity | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<{
    type: Activity["type"];
    description: string;
    happened_at: string;
    follow_up_date: string;
    done: boolean;
  }>({
    type: row?.type || "Note",
    description: row?.description || "",
    happened_at: localDateTimeInputValue(row?.happened_at),
    follow_up_date: row?.follow_up_date || "",
    done: row?.done || false,
  });
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api(row ? `/activities/${row.id}` : "/activities", {
        method: row ? "PUT" : "POST",
        body: JSON.stringify({
          ...form,
          contact_id: contactId || null,
          deal_id: dealId || null,
          happened_at: new Date(form.happened_at).toISOString(),
          follow_up_date: form.follow_up_date || null,
        }),
      });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <Modal title={row ? "Edit activity" : "Log activity"} onClose={onClose}>
      <form className="record-form" onSubmit={submit}>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Type
          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as Activity["type"] })
            }
          >
            <option>Note</option>
            <option>Call</option>
            <option>Email</option>
          </select>
        </label>
        <label>
          Description <span>*</span>
          <textarea
            required
            minLength={1}
            maxLength={5000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Happened at <span>*</span>
          <input
            type="datetime-local"
            required
            value={form.happened_at}
            onChange={(e) => setForm({ ...form, happened_at: e.target.value })}
          />
        </label>
        <label>
          Follow-up date
          <input
            type="date"
            value={form.follow_up_date}
            onChange={(e) =>
              setForm({ ...form, follow_up_date: e.target.value })
            }
          />
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.done}
            onChange={(e) => setForm({ ...form, done: e.target.checked })}
          />
          Done
        </label>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            Save activity
          </button>
        </div>
      </form>
    </Modal>
  );
}

function OrganizationDetail({ theme, onToggle }: ThemeProps) {
  const { id } = useParams();
  const [data, setData] = useState<Organization | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      api<Organization>(`/organizations/${id}`)
        .then(setData)
        .catch((e) => setError(e.message)),
    [id],
  );
  useEffect(() => {
    void load();
  }, [load]);
  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="loading">Loading organization...</div>;
  return (
    <>
      <header className="detail-header">
        <div>
          <span className="detail-kind">Organization</span>
          <h1>{data.name}</h1>
        </div>
        <ThemeToggle theme={theme} onToggle={onToggle} />
      </header>
      <section className="summary-card">
        <div>
          <span>Industry</span>
          <strong>{data.industry || "-"}</strong>
        </div>
        <div>
          <span>Website</span>
          <strong>{data.website || "-"}</strong>
        </div>
        <div>
          <span>Contacts</span>
          <strong>{data.contacts?.length || 0}</strong>
        </div>
        <div>
          <span>Deals</span>
          <strong>{data.deals?.length || 0}</strong>
        </div>
      </section>
      {data.notes && (
        <section className="panel detail-panel">
          <h2>Notes</h2>
          <p>{data.notes}</p>
        </section>
      )}
      <section className="detail-grid">
        <article className="panel detail-panel">
          <h2>Linked contacts</h2>
          {data.contacts?.length ? (
            data.contacts.map((contact) => (
              <NavLink
                className="linked-row"
                key={contact.id}
                to={`/contacts/${contact.id}`}
              >
                <span>{contact.name}</span>
                <ChevronRight size={16} />
              </NavLink>
            ))
          ) : (
            <div className="empty-inline">No linked contacts.</div>
          )}
        </article>
        <article className="panel detail-panel">
          <h2>Linked deals</h2>
          {data.deals?.length ? (
            data.deals.map((deal) => (
              <NavLink
                className="linked-row"
                key={deal.id}
                to={`/deals/${deal.id}`}
              >
                <span>{deal.name}</span>
                <strong>{money(deal.value)}</strong>
              </NavLink>
            ))
          ) : (
            <div className="empty-inline">No linked deals.</div>
          )}
        </article>
      </section>
    </>
  );
}

function ContactDetail({ theme, onToggle }: ThemeProps) {
  const { id } = useParams();
  const [data, setData] = useState<ContactDetail | null>(null);
  const [error, setError] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(
    null,
  );
  const load = useCallback(
    () =>
      api<ContactDetail>(`/contacts/${id}`)
        .then(setData)
        .catch((e) => setError(e.message)),
    [id],
  );
  const confirmDeleteActivity = async () => {
    if (!deletingActivity) return;
    try {
      await api(`/activities/${deletingActivity.id}`, { method: "DELETE" });
      setDeletingActivity(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    void load();
  }, [load]);
  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="loading">Loading contact...</div>;
  return (
    <>
      <header className="detail-header">
        <div>
          <span className="detail-kind">Contact</span>
          <h1>{data.name}</h1>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setEditingActivity(null);
              setShowActivity(true);
            }}
          >
            <Plus size={16} />
            Log activity
          </button>
        </div>
      </header>
      <section className="summary-card">
        <div>
          <span>Status</span>
          <strong>{data.status}</strong>
        </div>
        <div>
          <span>Organization</span>
          <strong>{data.organization?.name || "-"}</strong>
        </div>
        <div>
          <span>Email</span>
          <strong>{data.email || "-"}</strong>
        </div>
        <div>
          <span>Phone</span>
          <strong>{data.phone || "-"}</strong>
        </div>
      </section>
      <section className="detail-grid">
        <article className="panel detail-panel">
          <h2>Linked deals</h2>
          {data.deals?.length ? (
            data.deals.map((deal: Deal) => (
              <NavLink
                className="linked-row"
                key={deal.id}
                to={`/deals/${deal.id}`}
              >
                <span>{deal.name}</span>
                <strong>{deal.stage}</strong>
              </NavLink>
            ))
          ) : (
            <div className="empty-inline">No linked deals.</div>
          )}
        </article>
        <article className="panel detail-panel">
          <h2>Timeline</h2>
          {data.timeline?.length ? (
            data.timeline.map((item: TimelineItem) => (
              <div
                className="timeline-row"
                key={`${item.kind}-${item.id || item.changed_at}`}
              >
                <div>
                  <strong>
                    {item.kind === "stage" ? "Stage change" : item.type}
                  </strong>
                  <p>{item.kind === "stage" ? item.text : item.description}</p>
                  {item.follow_up_date && (
                    <span className={item.done ? "done-label" : "follow-label"}>
                      {item.done ? "Done" : "Follow-up"} ·{" "}
                      {localDate(item.follow_up_date)}
                    </span>
                  )}
                </div>
                <div className="timeline-actions">
                  <time>{localTime(item.happened_at)}</time>
                  {item.kind !== "stage" && (
                    <>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Edit activity ${item.description}`}
                        onClick={() => {
                          setEditingActivity(item);
                          setShowActivity(true);
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="icon-button danger"
                        type="button"
                        aria-label={`Delete activity ${item.description}`}
                        onClick={() => setDeletingActivity(item)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="empty-inline">No timeline entries.</div>
          )}
        </article>
      </section>
      {showActivity && (
        <ActivityForm
          contactId={Number(id)}
          row={editingActivity}
          onClose={() => setShowActivity(false)}
          onSaved={() => {
            setShowActivity(false);
            load();
          }}
        />
      )}
      {deletingActivity && (
        <ConfirmDelete
          name={deletingActivity.description}
          kind="activity"
          preview={null}
          onCancel={() => setDeletingActivity(null)}
          onConfirm={confirmDeleteActivity}
        />
      )}
    </>
  );
}

function DealDetail({ theme, onToggle }: ThemeProps) {
  const { id } = useParams();
  const [data, setData] = useState<DealDetail | null>(null);
  const [error, setError] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(
    null,
  );
  const load = useCallback(
    () =>
      api<DealDetail>(`/deals/${id}`)
        .then(setData)
        .catch((e) => setError(e.message)),
    [id],
  );
  const confirmDeleteActivity = async () => {
    if (!deletingActivity) return;
    try {
      await api(`/activities/${deletingActivity.id}`, { method: "DELETE" });
      setDeletingActivity(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    void load();
  }, [load]);
  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="loading">Loading deal...</div>;
  return (
    <>
      <header className="detail-header">
        <div>
          <span className="detail-kind">Deal</span>
          <h1>{data.name}</h1>
          {data.late && <span className="late-label">Late</span>}
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setEditingActivity(null);
              setShowActivity(true);
            }}
          >
            <Plus size={16} />
            Log activity
          </button>
        </div>
      </header>
      <section className="summary-card">
        <div>
          <span>Organization</span>
          <strong>{data.organization?.name || "-"}</strong>
        </div>
        <div>
          <span>Stage</span>
          <strong>{data.stage}</strong>
        </div>
        <div>
          <span>Value</span>
          <strong className="mono">{money(data.value)}</strong>
        </div>
        <div>
          <span>Close date</span>
          <strong>{localDate(data.expected_close_date)}</strong>
        </div>
      </section>
      <section className="detail-grid">
        <article className="panel detail-panel">
          <h2>Deal summary</h2>
          <dl className="detail-list">
            <div>
              <dt>Probability</dt>
              <dd>{data.probability}%</dd>
            </div>
            <div>
              <dt>Main contact</dt>
              <dd>{data.contact?.name || "-"}</dd>
            </div>
            <div>
              <dt>Actual close date</dt>
              <dd>
                {data.actual_close_date
                  ? localDate(data.actual_close_date)
                  : "-"}
              </dd>
            </div>
          </dl>
        </article>
        <article className="panel detail-panel">
          <h2>Timeline</h2>
          {data.timeline?.length ? (
            data.timeline.map((item: TimelineItem) => (
              <div
                className="timeline-row"
                key={`${item.kind}-${item.id || item.changed_at}`}
              >
                <div>
                  <strong>
                    {item.kind === "stage" ? "Stage change" : item.type}
                  </strong>
                  <p>{item.kind === "stage" ? item.text : item.description}</p>
                  {item.follow_up_date && (
                    <span className={item.done ? "done-label" : "follow-label"}>
                      {item.done ? "Done" : "Follow-up"} ·{" "}
                      {localDate(item.follow_up_date)}
                    </span>
                  )}
                </div>
                <div className="timeline-actions">
                  <time>{localTime(item.happened_at)}</time>
                  {item.kind !== "stage" && (
                    <>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Edit activity ${item.description}`}
                        onClick={() => {
                          setEditingActivity(item);
                          setShowActivity(true);
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="icon-button danger"
                        type="button"
                        aria-label={`Delete activity ${item.description}`}
                        onClick={() => setDeletingActivity(item)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="empty-inline">No timeline entries.</div>
          )}
        </article>
      </section>
      {showActivity && (
        <ActivityForm
          dealId={Number(id)}
          row={editingActivity}
          onClose={() => setShowActivity(false)}
          onSaved={() => {
            setShowActivity(false);
            load();
          }}
        />
      )}
      {deletingActivity && (
        <ConfirmDelete
          name={deletingActivity.description}
          kind="activity"
          preview={null}
          onCancel={() => setDeletingActivity(null)}
          onConfirm={confirmDeleteActivity}
        />
      )}
    </>
  );
}

function PipelineCard({ deal }: { deal: Deal }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: String(deal.id),
    data: { deal },
  });
  const { setNodeRef: setDroppableRef } = useDroppable({
    id: `deal-${deal.id}`,
    data: { deal, stage: deal.stage },
  });
  const setCardRef = (node: HTMLElement | null) => {
    setNodeRef(node);
    setDroppableRef(node);
  };
  return (
    <button
      ref={setCardRef}
      {...listeners}
      {...attributes}
      type="button"
      className={`pipeline-card ${isDragging ? "dragging" : ""}`}
      aria-label={`${deal.name}, ${deal.stage}, ${money(deal.value)}`}
    >
      <strong>{deal.name}</strong>
      <span>{deal.organization_name || "-"}</span>
      <div>
        <b className="mono">{money(deal.value)}</b>
        <em>{deal.probability}%</em>
      </div>
      {deal.late && <span className="late-label">Late</span>}
    </button>
  );
}

function PipelineColumn({
  column,
  onAdd,
}: {
  column: PipelineColumn;
  onAdd: (stage: (typeof STAGES)[number]) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `stage-${column.stage}`,
    data: { stage: column.stage },
  });
  return (
    <section
      ref={setNodeRef}
      className={`pipeline-column ${isOver ? "over" : ""}`}
    >
      <header>
        <div>
          <strong>{column.stage}</strong>
          <span>{column.cards.length} deals</span>
        </div>
        <div>
          <b>{shortMoney(column.open_value)}</b>
          <small>{shortMoney(column.weighted_value)} weighted</small>
        </div>
      </header>
      <div className="pipeline-card-list">
        {column.cards.map((deal: Deal) => (
          <PipelineCard key={deal.id} deal={deal} />
        ))}
      </div>
      <button
        className="column-add"
        type="button"
        onClick={() => onAdd(column.stage)}
      >
        <Plus size={15} />
        Add deal
      </button>
    </section>
  );
}

function PipelinePage({ theme, onToggle }: ThemeProps) {
  const [columns, setColumns] = useState<PipelineColumn[]>([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [initialStage, setInitialStage] =
    useState<(typeof STAGES)[number]>("New");
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const load = () =>
    api<PipelineColumn[]>("/pipeline")
      .then(setColumns)
      .catch((e) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);
  const onDragStart = (event: DragStartEvent) =>
    setActiveDeal(event.active.data.current?.deal || null);
  const onDragEnd = async (event: DragEndEvent) => {
    setActiveDeal(null);
    if (!event.over) return;
    const dealId = Number(event.active.id);
    const overData = event.over.data.current as
      { stage?: Deal["stage"]; deal?: Deal } | undefined;
    const stage =
      overData?.stage || String(event.over.id).replace("stage-", "");
    const targetColumn = columns.find((column) => column.stage === stage);
    if (!targetColumn) return;
    if (overData?.deal?.id === dealId) return;
    const activeRect = event.active.rect.current.translated;
    const activeCenterY = activeRect
      ? activeRect.top + activeRect.height / 2
      : undefined;
    const targetCenterY = overData?.deal
      ? event.over.rect.top + event.over.rect.height / 2
      : undefined;
    const nextPosition = pipelineDropPosition(
      targetColumn.cards,
      dealId,
      overData?.deal?.id,
      activeCenterY,
      targetCenterY,
    );
    try {
      await api(`/pipeline/${dealId}`, {
        method: "PUT",
        body: JSON.stringify({ stage, position: nextPosition }),
      });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  if (error)
    return (
      <>
        <ErrorState message={error} retry={load} />
      </>
    );
  if (!columns.length)
    return <div className="loading">Loading pipeline...</div>;
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Pipeline</h1>
          <p className="period">Move and prioritize opportunities</p>
        </div>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button
            className="primary-button"
            onClick={() => {
              setInitialStage("New");
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add deal
          </button>
        </div>
      </header>
      <DndContext
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="pipeline-board">
          {columns.map((column) => (
            <PipelineColumn
              key={column.stage}
              column={column}
              onAdd={(stage) => {
                setInitialStage(stage);
                setShowForm(true);
              }}
            />
          ))}
        </div>
        <DragOverlay>
          {activeDeal ? (
            <div className="pipeline-card overlay-card">
              <strong>{activeDeal.name}</strong>
              <b>{money(activeDeal.value)}</b>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      {showForm && (
        <DealForm
          row={null}
          initialStage={initialStage}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </>
  );
}

export default App;
