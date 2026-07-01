import { Cocktail } from "@/services/api/types/cocktail";
import { SortEnum } from "@/services/api/types/sort-type";

export type CocktailFilterType = {
  category?: string | null;
  search?: string | null;
};

export type CocktailSortType = {
  orderBy: keyof Cocktail;
  order: SortEnum;
};
