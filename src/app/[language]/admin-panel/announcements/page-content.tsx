"use client";

import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useTranslation } from "@/services/i18n/client";
import { useCallback, useMemo } from "react";
import {
  useGetAnnouncementsListQuery,
  announcementsQueryKeys,
} from "./queries/queries";
import { Button } from "@/components/ui/button";
import { Announcement } from "@/services/api/types/announcement";
import Link from "@/components/link";
import useConfirmDialog from "@/components/confirm-dialog/use-confirm-dialog";
import { useDeleteAnnouncementService } from "@/services/api/services/announcements";
import removeDuplicatesFromArrayObjects from "@/services/helpers/remove-duplicates-from-array-of-objects";
import { InfiniteData, useQueryClient } from "@tanstack/react-query";
import Trash2 from "lucide-react/dist/esm/icons/trash-2";
import Pencil from "lucide-react/dist/esm/icons/pencil";
import { format } from "date-fns";

function AnnouncementCard({ announcement }: { announcement: Announcement }) {
  const { t } = useTranslation("announcements");
  const { confirmDialog } = useConfirmDialog();
  const fetchDelete = useDeleteAnnouncementService();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    const isConfirmed = await confirmDialog({
      title: t("announcements:confirm.delete.title"),
      message: t("announcements:confirm.delete.message"),
    });

    if (isConfirmed) {
      const previousData = queryClient.getQueryData<
        InfiniteData<{ nextPage: number; data: Announcement[] }>
      >(announcementsQueryKeys.list().sub.by({ sort: undefined }).key);

      await queryClient.cancelQueries({
        queryKey: announcementsQueryKeys.list().key,
      });

      const newData = {
        ...previousData,
        pages: previousData?.pages.map((page) => ({
          ...page,
          data: page?.data.filter((item) => item.id !== announcement.id),
        })),
      };

      queryClient.setQueryData(
        announcementsQueryKeys.list().sub.by({ sort: undefined }).key,
        newData
      );

      await fetchDelete({ id: announcement.id });
    }
  };

  const posterName = [
    announcement.poster?.firstName,
    announcement.poster?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{announcement.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("announcements:postedBy")} {posterName} &middot;{" "}
            {format(new Date(announcement.date), "MMM d, yyyy 'at' h:mm a")}
          </p>
          <p className="mt-3 whitespace-pre-wrap">{announcement.message}</p>
          {announcement.imageUrl && (
            <img
              loading="lazy"
              src={announcement.imageUrl}
              alt={announcement.title}
              className="mt-3 max-h-64 rounded-md object-cover"
            />
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <Button asChild variant="ghost" size="icon">
            <Link href={`/admin-panel/announcements/edit/${announcement.id}`}>
              <Pencil className="size-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10"
            onClick={handleDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function Announcements() {
  const { t } = useTranslation("announcements");

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetAnnouncementsListQuery();

  const handleLoadMore = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const result = useMemo(() => {
    const result =
      (data?.pages.flatMap((page) => page?.data) as Announcement[]) ??
      ([] as Announcement[]);

    return removeDuplicatesFromArrayObjects(result, "id");
  }, [data]);

  return (
    <div className="mx-auto w-full max-w-screen-md px-4">
      <div className="flex flex-col gap-6 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-3xl font-semibold">{t("announcements:title")}</h3>
          <Button
            asChild
            className="bg-success text-success-foreground hover:bg-success/90"
          >
            <Link href="/admin-panel/announcements/create">
              {t("announcements:actions.create")}
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-4 pb-6">
          {result.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">
              {t("announcements:empty")}
            </p>
          )}
          {result.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
            />
          ))}
          {hasNextPage && (
            <Button
              variant="outline"
              onClick={handleLoadMore}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? "Loading..." : "Load More"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default withPageRequiredAuth(Announcements);
