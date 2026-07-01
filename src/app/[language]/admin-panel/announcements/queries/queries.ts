import { useGetAnnouncementsService } from "@/services/api/services/announcements";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { createQueryKeys } from "@/services/react-query/query-key-factory";
import { useInfiniteQuery } from "@tanstack/react-query";

export const announcementsQueryKeys = createQueryKeys(["announcements"], {
  list: () => ({
    key: [],
    sub: {
      by: ({ sort }: { sort?: unknown }) => ({
        key: [sort],
      }),
    },
  }),
});

export const useGetAnnouncementsListQuery = () => {
  const fetch = useGetAnnouncementsService();

  const query = useInfiniteQuery({
    queryKey: announcementsQueryKeys.list().sub.by({ sort: undefined }).key,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const { status, data } = await fetch(
        {
          page: pageParam,
          limit: 10,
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
