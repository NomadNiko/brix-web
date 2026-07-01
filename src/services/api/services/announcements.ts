import { useCallback } from "react";
import useFetch from "../use-fetch";
import { API_URL } from "../config";
import wrapperFetchJsonResponse from "../wrapper-fetch-json-response";
import { Announcement } from "../types/announcement";
import { InfinityPaginationType } from "../types/infinity-pagination";
import { SortEnum } from "../types/sort-type";
import { RequestConfigType } from "./types/request-config";

export type AnnouncementsRequest = {
  page: number;
  limit: number;
  sort?: Array<{
    orderBy: keyof Announcement;
    order: SortEnum;
  }>;
};

export type AnnouncementsResponse = InfinityPaginationType<Announcement>;

export function useGetAnnouncementsService() {
  const fetch = useFetch();

  return useCallback(
    (data: AnnouncementsRequest, requestConfig?: RequestConfigType) => {
      const requestUrl = new URL(`${API_URL}/v1/announcements`);
      requestUrl.searchParams.append("page", data.page.toString());
      requestUrl.searchParams.append("limit", data.limit.toString());
      if (data.sort) {
        requestUrl.searchParams.append("sort", JSON.stringify(data.sort));
      }

      return fetch(requestUrl, {
        method: "GET",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<AnnouncementsResponse>);
    },
    [fetch]
  );
}

export type AnnouncementPostRequest = {
  title: string;
  message: string;
  imageUrl?: string | null;
  date?: string;
};

export type AnnouncementPostResponse = Announcement;

export function usePostAnnouncementService() {
  const fetch = useFetch();

  return useCallback(
    (data: AnnouncementPostRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/announcements`, {
        method: "POST",
        body: JSON.stringify(data),
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<AnnouncementPostResponse>);
    },
    [fetch]
  );
}

export type AnnouncementDeleteRequest = {
  id: Announcement["id"];
};

export type AnnouncementDeleteResponse = undefined;

export function useDeleteAnnouncementService() {
  const fetch = useFetch();

  return useCallback(
    (data: AnnouncementDeleteRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/announcements/${data.id}`, {
        method: "DELETE",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<AnnouncementDeleteResponse>);
    },
    [fetch]
  );
}

export type AnnouncementGetRequest = {
  id: Announcement["id"];
};

export type AnnouncementGetResponse = Announcement;

export function useGetAnnouncementService() {
  const fetch = useFetch();

  return useCallback(
    (data: AnnouncementGetRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/announcements/${data.id}`, {
        method: "GET",
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<AnnouncementGetResponse>);
    },
    [fetch]
  );
}

export type AnnouncementPatchRequest = {
  id: Announcement["id"];
  data: Partial<AnnouncementPostRequest>;
};

export type AnnouncementPatchResponse = Announcement;

export function usePatchAnnouncementService() {
  const fetch = useFetch();

  return useCallback(
    (data: AnnouncementPatchRequest, requestConfig?: RequestConfigType) => {
      return fetch(`${API_URL}/v1/announcements/${data.id}`, {
        method: "PATCH",
        body: JSON.stringify(data.data),
        ...requestConfig,
      }).then(wrapperFetchJsonResponse<AnnouncementPatchResponse>);
    },
    [fetch]
  );
}
