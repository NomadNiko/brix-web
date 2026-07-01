"use client";

import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useGetCocktailService } from "@/services/api/services/cocktails";
import { Cocktail } from "@/services/api/types/cocktail";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "@/components/link";
import { getGlasswareImage } from "@/services/glassware/glassware-options";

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

function ViewCocktailContent() {
  const params = useParams<{ id: string }>();
  const fetchCocktail = useGetCocktailService();
  const [cocktail, setCocktail] = useState<Cocktail | null>(null);
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  useEffect(() => {
    const load = async () => {
      const { status, data } = await fetchCocktail({ id: params.id });
      if (status === HTTP_CODES_ENUM.OK && data) {
        setCocktail(data);
      }
    };
    load();
  }, [params.id, fetchCocktail]);

  if (!cocktail) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin-panel/cocktails">← Back to List</Link>
        </Button>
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

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{cocktail.name}</h1>
            {cocktail.category && (
              <span className="mt-1 inline-block rounded-full bg-muted px-3 py-0.5 text-sm">
                {cocktail.category}
              </span>
            )}
          </div>
          {cocktail.imageUrl && (
            <img
              loading="lazy"
              src={cocktail.imageUrl}
              alt={cocktail.name}
              className="size-24 rounded-lg object-cover"
            />
          )}
        </div>

        {cocktail.description && (
          <p className="mt-3 text-muted-foreground">{cocktail.description}</p>
        )}

        <div className="mt-3 flex items-center gap-3">
          {(() => {
            const glassImage = getGlasswareImage(cocktail.glassware);
            return glassImage ? (
              <img
                loading="lazy"
                src={glassImage}
                alt={cocktail.glassware}
                className="size-12 rounded-md object-cover"
              />
            ) : null;
          })()}
          <span className="text-sm text-muted-foreground">
            🥃 {cocktail.glassware}
          </span>
        </div>

        {/* Ingredients */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Ingredients</h2>
          <ul className="mt-2 space-y-1.5">
            {cocktail.ingredients.map((ing, idx) => (
              <li key={idx} className="flex items-baseline gap-2">
                <span className="font-medium">{ing.name}</span>
                <span className="text-sm text-muted-foreground">
                  {ing.type === "measured" &&
                  ing.amount !== undefined &&
                  ing.unitType
                    ? formatAmount(ing.amount, ing.unitType, unitSystem)
                    : (ing.quantity ?? "")}
                </span>
                {ing.displayNote && (
                  <span className="text-sm italic text-muted-foreground">
                    ({ing.displayNote})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Instructions</h2>
          <ol className="mt-2 space-y-2">
            {cocktail.instructions.map((inst) => (
              <li key={inst.step} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                  {inst.step}
                </span>
                <span>{inst.text}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Notes */}
        {cocktail.notes && (
          <div className="mt-6 rounded-md bg-muted/50 p-3">
            <p className="text-sm">
              <span className="font-medium">Notes:</span> {cocktail.notes}
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          <Button asChild>
            <Link href={`/admin-panel/cocktails/edit/${cocktail.id}`}>
              Edit Cocktail
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default withPageRequiredAuth(ViewCocktailContent);
