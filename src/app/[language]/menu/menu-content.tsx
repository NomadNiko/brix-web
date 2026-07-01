"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useGetCocktailsService } from "@/services/api/services/cocktails";
import { Cocktail } from "@/services/api/types/cocktail";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getGlasswareImage } from "@/services/glassware/glassware-options";
import Search from "lucide-react/dist/esm/icons/search";

const ML_PER_OZ = 29.5735;
const G_PER_OZ = 28.3495;

function formatAmount(
  amount: number,
  unitType: "volume" | "weight",
  system: "metric" | "imperial"
) {
  if (system === "metric") {
    return unitType === "volume"
      ? `${Math.round(amount)} ml`
      : `${Math.round(amount)} g`;
  }
  const perOz = unitType === "volume" ? ML_PER_OZ : G_PER_OZ;
  const oz = amount / perOz;
  const rounded = Math.round(oz * 4) / 4;
  return `${rounded} oz`;
}

function CocktailCard({
  cocktail,
  unitSystem,
}: {
  cocktail: Cocktail;
  unitSystem: "metric" | "imperial";
}) {
  const glassImage = getGlasswareImage(cocktail.glassware);

  return (
    <div className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Header */}
      <div className="flex items-start gap-4 p-5 pb-3">
        {glassImage && (
          <img
            loading="lazy"
            src={glassImage}
            alt={cocktail.glassware}
            className="size-14 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold leading-tight">{cocktail.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {cocktail.category && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {cocktail.category}
              </span>
            )}
            <span>{cocktail.glassware}</span>
          </div>
        </div>
        {cocktail.imageUrl && (
          <img
            loading="lazy"
            src={cocktail.imageUrl}
            alt={cocktail.name}
            className="size-16 shrink-0 rounded-lg object-cover"
          />
        )}
      </div>

      {cocktail.description && (
        <p className="px-5 pb-2 text-sm text-muted-foreground">
          {cocktail.description}
        </p>
      )}

      {/* Ingredients */}
      <div className="px-5 py-3">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Ingredients
        </h3>
        <ul className="space-y-1">
          {cocktail.ingredients.map((ing, idx) => (
            <li
              key={idx}
              className="flex items-baseline justify-between gap-2 text-sm"
            >
              <span className="font-medium">{ing.name}</span>
              <span className="shrink-0 text-muted-foreground">
                {ing.type === "measured" &&
                ing.amount !== undefined &&
                ing.unitType
                  ? formatAmount(ing.amount, ing.unitType, unitSystem)
                  : (ing.quantity ?? "")}
              </span>
            </li>
          ))}
          {cocktail.ingredients
            .filter((ing) => ing.displayNote)
            .map((ing, idx) => (
              <li
                key={`note-${idx}`}
                className="text-xs italic text-muted-foreground"
              >
                {ing.name}: {ing.displayNote}
              </li>
            ))}
        </ul>
      </div>

      {/* Instructions */}
      <div className="border-t px-5 py-3">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Method
        </h3>
        <ol className="space-y-1.5">
          {cocktail.instructions.map((inst) => (
            <li key={inst.step} className="flex gap-2 text-sm">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                {inst.step}
              </span>
              <span>{inst.text}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Notes */}
      {cocktail.notes && (
        <div className="border-t px-5 py-3">
          <p className="text-sm italic text-muted-foreground">
            💡 {cocktail.notes}
          </p>
        </div>
      )}
    </div>
  );
}

export default function MenuContent() {
  const fetchCocktails = useGetCocktailsService();
  const [cocktails, setCocktails] = useState<Cocktail[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  const loadCocktails = useCallback(
    async (pageNum: number, search?: string) => {
      setLoading(true);
      const { status, data } = await fetchCocktails({
        page: pageNum,
        limit: 50,
        filters: search ? { search } : undefined,
        sort: [{ orderBy: "name", order: "ASC" as never }],
      });
      if (status === HTTP_CODES_ENUM.OK) {
        setCocktails((prev) =>
          pageNum === 1 ? data.data : [...prev, ...data.data]
        );
        setHasNextPage(data.hasNextPage);
      }
      setLoading(false);
    },
    [fetchCocktails]
  );

  useEffect(() => {
    loadCocktails(1);
  }, [loadCocktails]);

  const handleSearch = () => {
    setPage(1);
    setCocktails([]);
    loadCocktails(1, searchQuery || undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadCocktails(nextPage, searchQuery || undefined);
  };

  // Group by category
  const grouped = useMemo(() => {
    const map = new Map<string, Cocktail[]>();
    for (const c of cocktails) {
      const cat = c.category || "Other";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(c);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [cocktails]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold">Cocktail Menu</h1>
        <p className="mt-2 text-muted-foreground">
          Browse our full recipe collection
        </p>
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search cocktails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="ps-9"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={unitSystem === "metric" ? "default" : "outline"}
            size="sm"
            onClick={() => setUnitSystem("metric")}
          >
            Metric
          </Button>
          <Button
            variant={unitSystem === "imperial" ? "default" : "outline"}
            size="sm"
            onClick={() => setUnitSystem("imperial")}
          >
            Imperial
          </Button>
        </div>
      </div>

      {/* Content */}
      {!loading && cocktails.length === 0 && (
        <p className="py-16 text-center text-muted-foreground">
          No cocktails found.
        </p>
      )}

      {grouped.map(([category, items]) => (
        <div key={category} className="mb-8">
          <h2 className="mb-4 border-b pb-2 text-2xl font-bold">{category}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((cocktail) => (
              <CocktailCard
                key={cocktail.id}
                cocktail={cocktail}
                unitSystem={unitSystem}
              />
            ))}
          </div>
        </div>
      ))}

      {hasNextPage && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={handleLoadMore} disabled={loading}>
            {loading ? "Loading..." : "Load More"}
          </Button>
        </div>
      )}

      {loading && cocktails.length === 0 && (
        <div className="flex items-center justify-center py-16">
          <p className="text-muted-foreground">Loading cocktails...</p>
        </div>
      )}
    </div>
  );
}
