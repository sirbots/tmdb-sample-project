"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { GENRES, SORT_OPTIONS, DEFAULT_SORT } from "@/lib/constants";

const selectClasses =
  "appearance-none rounded-full border border-ink/10 bg-paper px-4 py-2 pr-9 text-sm text-ink shadow-card transition-colors cursor-pointer hover:border-ink/30 focus:outline-none focus:ring-2 focus:ring-lime";

/**
 * Genre + sort controls and a grid/list view toggle. State lives in the URL
 * (?genre=…&sort=…&view=…), so the server re-renders the grid on change and
 * links stay shareable. useTransition keeps the controls responsive and lets
 * us dim them while the new list loads.
 */
export default function FilterSortBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const view = searchParams.get("view") === "list" ? "list" : "grid";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  return (
    <div
      className={`mb-8 flex flex-wrap items-center gap-3 transition-opacity ${
        isPending ? "opacity-60" : ""
      }`}
      aria-busy={isPending}
    >
      <label className="relative inline-flex items-center">
        <span className="sr-only">Filter by genre</span>
        <select
          className={selectClasses}
          value={searchParams.get("genre") ?? ""}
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
      </label>

      <label className="relative inline-flex items-center">
        <span className="sr-only">Sort by</span>
        <select
          className={selectClasses}
          value={searchParams.get("sort") ?? DEFAULT_SORT}
          onChange={(e) => updateParam("sort", e.target.value)}
        >
          {Object.entries(SORT_OPTIONS).map(([key, option]) => (
            <option key={key} value={key}>
              {option.label}
            </option>
          ))}
        </select>
        <SelectChevron />
      </label>

      <div
        role="group"
        aria-label="Layout"
        className="ml-auto inline-flex rounded-full border border-ink/10 bg-paper p-1 shadow-card"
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
