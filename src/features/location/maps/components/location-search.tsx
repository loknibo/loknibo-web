import { useEffect, useId, useRef, useState } from "react";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

import { AUTOCOMPLETE_DEBOUNCE_MS } from "../config";
import { type SelectedPlace, usePlaceAutocomplete } from "../use-place-autocomplete";

// Copy is injected so the component stays feature-agnostic (onboarding passes
// `auth` strings, the profile passes `profile` strings).
export type LocationSearchLabels = {
  placeholder: string;
  loading: string;
  empty: string;
  error: string;
  detailsError: string;
};

type LocationSearchProps = {
  labels: LocationSearchLabels;
  language?: string;
  onSelect: (place: SelectedPlace) => void;
};

export function LocationSearch({ labels, language, onSelect }: LocationSearchProps) {
  const { suggestions, status, search, selectPlace, reset } = usePlaceAutocomplete(language);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [resolving, setResolving] = useState(false);
  const [resolveFailed, setResolveFailed] = useState(false);

  const listId = useId();
  const optionIdPrefix = useId();
  const skipNextSearch = useRef(false);

  // Debounce the billable autocomplete request.
  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void search(query);
    }, AUTOCOMPLETE_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [query, search]);

  const choose = async (placeId: string) => {
    setResolving(true);
    setResolveFailed(false);
    const place = await selectPlace(placeId);
    setResolving(false);

    if (!place) {
      setResolveFailed(true);
      return;
    }

    const label = place.address ?? query;
    skipNextSearch.current = true;
    setQuery(label);
    setOpen(false);
    setActiveIndex(-1);
    reset();
    onSelect(place);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      void choose(suggestions[activeIndex].placeId);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && (status === "loading" || suggestions.length > 0 || status === "empty");

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-s-3 flex items-center text-muted-foreground"
        >
          {resolving ? (
            <Spinner className="size-4" />
          ) : (
            <Icon className="size-4" icon={Search01Icon} />
          )}
        </span>
        <Input
          aria-activedescendant={activeIndex >= 0 ? `${optionIdPrefix}-${activeIndex}` : undefined}
          aria-autocomplete="list"
          aria-controls={showList ? listId : undefined}
          aria-expanded={showList}
          autoComplete="off"
          className="bg-card ps-9"
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setResolveFailed(false);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={labels.placeholder}
          role="combobox"
          type="text"
          value={query}
        />
      </div>

      {showList ? (
        <div
          className="overflow-hidden rounded-xl border border-border bg-card"
          id={listId}
          role="listbox"
        >
          {status === "loading" && suggestions.length === 0 ? (
            <p className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              {labels.loading}
            </p>
          ) : null}

          {status === "empty" ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">{labels.empty}</p>
          ) : null}

          {suggestions.map((suggestion, index) => (
            <div
              aria-selected={index === activeIndex}
              className={cn(
                "cursor-pointer px-3 py-2.5 text-sm",
                index === activeIndex ? "bg-muted" : "hover:bg-muted/60",
              )}
              id={`${optionIdPrefix}-${index}`}
              key={suggestion.placeId}
              onMouseDown={(event) => {
                // Keep the input focused so blur does not close the list first.
                event.preventDefault();
                void choose(suggestion.placeId);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
              tabIndex={-1}
            >
              <span className="block font-medium text-foreground">{suggestion.primaryText}</span>
              {suggestion.secondaryText ? (
                <span className="block text-xs text-muted-foreground">
                  {suggestion.secondaryText}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <p className="text-sm text-destructive" role="alert">
          {labels.error}
        </p>
      ) : null}

      {resolveFailed ? (
        <p className="text-sm text-destructive" role="alert">
          {labels.detailsError}
        </p>
      ) : null}
    </div>
  );
}
