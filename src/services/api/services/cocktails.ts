import { useCallback } from "react";
import useFetch from "../use-fetch";
import { API_URL } from "../config";
import wrapperFetchJsonResponse from "../wrapper-fetch-json-response";
import { Cocktail } from "../types/cocktail";
import { InfinityPaginationType } from "../types/infinity-pagination";
import { SortEnum } from "../types/sort-type";
import { RequestConfigType } from "./types/request-config";

export type CocktailsRequest = {
  page: number;
  limit: number;
  filters?: {
    category?: string | null;
    search?: string | null;
  };
  sort?: Array<{
    orderBy: keyof Cocktail;
    order: SortEnum;
  }>;
};

export type CocktailsResponse = InfinityPaginationType<Cocktail>;

export function useGetCocktailsService() {
  const fetch = useFetch();

  return useCallback(
    (data: CocktailsRequest, requestConfig?: RequestConfigType) => {
      const requestUrl = new URL(`${API_URL}/v1/cocktails`);
      requestUrl.searchParams.append("page", data.page.toString());
      requestUrl.searchParams.append("limit", data.limit.toString());
      if (data.filters) {
        requestUrl.searchParams.append("filters", JSON.stringify(data.filters));
      }
      if (data.sort) {
        requestUrl.searchParams.append("sort", JSON.stringify(data.sort));
      }

      return fetch(requestUrl, {
        method: "GET",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<CocktailsResponse>);
    },
    [fetch]
  );
}

export type CocktailRequest = {
  id: Cocktail["id"];
};

export type CocktailResponse = Cocktail;

export function useGetCocktailService() {
  const fetch = useFetch();

  return useCallback(
    (data: CocktailRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/cocktails/${data.id}`, {
        method: "GET",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<CocktailResponse>);
    },
    [fetch]
  );
}

export type CocktailPostRequest = {
  name: string;
  description?: string | null;
  category?: string | null;
  glassware: string;
  imageUrl?: string | null;
  ingredients: Cocktail["ingredients"];
  instructions: Cocktail["instructions"];
  notes?: string | null;
};

export type CocktailPostResponse = Cocktail;

export function usePostCocktailService() {
  const fetch = useFetch();

  return useCallback(
    (data: CocktailPostRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/cocktails`, {
        method: "POST",
        body: JSON.stringify(data),
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<CocktailPostResponse>);
    },
    [fetch]
  );
}

export type CocktailPatchRequest = {
  id: Cocktail["id"];
  data: Partial<CocktailPostRequest>;
};

export type CocktailPatchResponse = Cocktail;

export function usePatchCocktailService() {
  const fetch = useFetch();

  return useCallback(
    (data: CocktailPatchRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/cocktails/${data.id}`, {
        method: "PATCH",
        body: JSON.stringify(data.data),
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<CocktailPatchResponse>);
    },
    [fetch]
  );
}

export type CocktailDeleteRequest = {
  id: Cocktail["id"];
};

export type CocktailDeleteResponse = undefined;

export function useDeleteCocktailService() {
  const fetch = useFetch();

  return useCallback(
    (data: CocktailDeleteRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/cocktails/${data.id}`, {
        method: "DELETE",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<CocktailDeleteResponse>);
    },
    [fetch]
  );
}
