import { useGetCocktailsService } from "@/services/api/services/cocktails";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { createQueryKeys } from "@/services/react-query/query-key-factory";
import { useInfiniteQuery } from "@tanstack/react-query";
import { CocktailFilterType, CocktailSortType } from "../cocktail-filter-types";

export const cocktailsQueryKeys = createQueryKeys(["cocktails"], {
  list: () => ({
    key: [],
    sub: {
      by: ({
        sort,
        filter,
      }: {
        filter: CocktailFilterType | undefined;
        sort?: CocktailSortType | undefined;
      }) => ({
        key: [sort, filter],
      }),
    },
  }),
});

export const useGetCocktailsListQuery = ({
  sort,
  filter,
}: {
  filter?: CocktailFilterType | undefined;
  sort?: CocktailSortType | undefined;
} = {}) => {
  const fetch = useGetCocktailsService();

  const query = useInfiniteQuery({
    queryKey: cocktailsQueryKeys.list().sub.by({ sort, filter }).key,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const { status, data } = await fetch(
        {
          page: pageParam,
          limit: 10,
          filters: filter,
          sort: sort ? [sort] : undefined,
        },
        {
          signal,
        }
      );

      if (status === HTTP_CODES_ENUM.OK) {
        return {
          data: data.data,
          nextPage: data.hasNextPage ? pageParam + 1 : undefined,
        };
      }
    },
    getNextPageParam: (lastPage) => {
      return lastPage?.nextPage;
    },
    gcTime: 0,
  });

  return query;
};
