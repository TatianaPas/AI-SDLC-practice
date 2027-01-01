import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "./api";
import type { SearchResult } from "./types";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const requestId = useRef(0);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      setError("");
      setOpen(false);
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    setOpen(true);
    const timeout = window.setTimeout(async () => {
      try {
        const next = await api<SearchResult[]>(
          `/search?q=${encodeURIComponent(query.trim())}`,
        );
        if (requestId.current === id) setResults(next);
      } catch (searchError) {
        if (requestId.current === id) {
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Search failed",
          );
        }
      } finally {
        if (requestId.current === id) setLoading(false);
      }
    }, 150);
    return () => window.clearTimeout(timeout);
  }, [query]);

  function navigateTo(result: SearchResult) {
    const route =
      result.type === "organization"
        ? "organizations"
        : result.type === "contact"
          ? "contacts"
          : "deals";
    navigate(`/${route}/${result.id}`);
    setOpen(false);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      navigateTo(results[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="global-search">
      <Search size={16} aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => query && setOpen(true)}
        placeholder="Search records"
        aria-label="Global search"
        aria-controls="global-search-results"
      />
      {open && (
        <div
          id="global-search-results"
          className="global-search-results"
          role="listbox"
        >
          {loading && <p className="search-state">Searching...</p>}
          {!loading && error && (
            <p className="search-state search-error" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && results.length === 0 && (
            <p className="search-state">No matching records</p>
          )}
          {!loading &&
            !error &&
            results.map((result, index) => (
              <button
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                className={index === activeIndex ? "active" : ""}
                key={`${result.type}-${result.id}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => navigateTo(result)}
              >
                <span>{result.name}</span>
                <small>{result.type}</small>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
