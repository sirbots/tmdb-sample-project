"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

import { GENRES, SORT_OPTIONS, DEFAULT_SORT } from "@/lib/constants";

const selectClasses =
  "appearance-none rounded-full border border-ink/10 bg-paper px-4 py-2 pr-9 text-sm text-ink shadow-card transition-colors cursor-pointer hover:border-ink/30 focus:outline-none focus:ring-2 focus:ring-lime disabled:cursor-not-allowed disabled:opacity-50";

const pillClasses =
  "inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-4 py-2 text-sm text-ink shadow-card transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-lime disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Genre + sort controls, a "Surprise me" button, a favorites toggle, and a
 * grid/list view switch. Filter/sort/view/favorites state all lives in the URL
 * (?genre=…&sort=…&view=…&favorites=1); useTransition keeps the controls
 * responsive and dims them while the server re-renders.
 */
export default function FilterSortBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isSurprising, setIsSurprising] = useState(false);
  const [surpriseFailed, setSurpriseFailed] = useState(false);

  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const showingFavorites = searchParams.get("favorites") === "1";
  const showingHits = searchParams.get("hits") === "1";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Any change to the result set returns to page 1 (view is layout-only).
    if (key !== "view") params.delete("page");
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  // Ask the server for a random highly-rated movie, then navigate to it. The
  // click timestamp seeds the randomness (and busts any cached response).
  const onSurprise = async () => {
    setIsSurprising(true);
    setSurpriseFailed(false);
    try {
      const res = await fetch(`/api/surprise?seed=${Date.now()}`);
      if (!res.ok) throw new Error(`surprise request failed (${res.status})`);
      const { slug } = (await res.json()) as { slug: string };
      router.push(`/movie/${slug}`);
    } catch (error) {
      console.error("[surprise] could not pick a movie:", error);
      setSurpriseFailed(true);
      setIsSurprising(false);
    }
  };

  return (
    <div className="mb-8">
      <div
        className={`flex flex-wrap items-center gap-3 transition-opacity ${
          isPending ? "opacity-60" : ""
        }`}
        aria-busy={isPending}
      >
        <div className="relative inline-flex items-center">
          <select
            aria-label="Filter by genre"
            className={selectClasses}
            value={searchParams.get("genre") ?? ""}
            disabled={showingFavorites}
            onChange={(e) => updateParam("genre", e.target.value)}
          >
            <option value="">All genres</option>
            {GENRES.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>

        <div className="relative inline-flex items-center">
          <select
            aria-label="Sort by"
            className={selectClasses}
            value={searchParams.get("sort") ?? DEFAULT_SORT}
            disabled={showingFavorites}
            onChange={(e) => updateParam("sort", e.target.value)}
          >
            {Object.entries(SORT_OPTIONS).map(([key, option]) => (
              <option key={key} value={key}>
                {option.label}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>

        <button
          type="button"
          className={pillClasses}
          onClick={onSurprise}
          disabled={isSurprising}
        >
          <span aria-hidden>🎲</span>
          {isSurprising ? "Finding…" : "Surprise me"}
        </button>

        <button
          type="button"
          aria-label="Only the hits"
          aria-pressed={showingHits}
          disabled={showingFavorites}
          className={`${pillClasses} ${
            showingHits ? "!bg-lime !border-lime" : ""
          }`}
          onClick={() => updateParam("hits", showingHits ? "" : "1")}
        >
          <span aria-hidden>💰</span>
          Only the hits
        </button>

        <button
          type="button"
          aria-label="Show favorites"
          aria-pressed={showingFavorites}
          className={`ml-auto ${pillClasses} ${
            showingFavorites ? "!bg-lime !border-lime" : ""
          }`}
          onClick={() => updateParam("favorites", showingFavorites ? "" : "1")}
        >
          <span aria-hidden>★</span>
          {showingFavorites ? "Showing favorites" : "Show favorites"}
        </button>

        <div
          role="group"
          aria-label="Layout"
          className="inline-flex rounded-full border border-ink/10 bg-paper p-1 shadow-card"
        >
          <ViewButton
            label="Grid view"
            active={view === "grid"}
            onClick={() => updateParam("view", "")}
          >
            ▦
          </ViewButton>
          <ViewButton
            label="List view"
            active={view === "list"}
            onClick={() => updateParam("view", "list")}
          >
            ☰
          </ViewButton>
        </div>
      </div>

      {surpriseFailed && (
        <p role="alert" className="mt-3 text-sm text-warm-dark">
          Couldn&apos;t find a surprise just now — please try again.
        </p>
      )}
    </div>
  );
}

function ViewButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer rounded-full px-3 py-1 text-sm transition-colors ${
        active ? "bg-lime text-ink" : "text-warm hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function SelectChevron() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-warm"
    >
      ▾
    </span>
  );
}
