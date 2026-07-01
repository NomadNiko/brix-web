"use client";

import { useTranslation } from "@/services/i18n/client";
import { useGetAnnouncementsService } from "@/services/api/services/announcements";
import { Announcement } from "@/services/api/types/announcement";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import Link from "@/components/link";
import useAuth from "@/services/auth/use-auth";

function AnnouncementFeedCard({
  announcement,
}: {
  announcement: Announcement;
}) {
  const { t } = useTranslation("home");

  const posterName = [
    announcement.poster?.firstName,
    announcement.poster?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <h3 className="text-lg font-semibold">{announcement.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("home:announcements.postedBy")} {posterName} &middot;{" "}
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
  );
}

function LoggedOutWelcome() {
  const { t } = useTranslation("home");

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 text-center">
      <h1
        className="text-3xl font-semibold sm:text-4xl"
        data-testid="home-title"
      >
        {t("home:welcome.title")}
      </h1>
      <p className="mt-4 text-muted-foreground">{t("home:welcome.message")}</p>

      <Button asChild className="mt-8" size="lg">
        <Link href="/sign-in">{t("home:welcome.signIn")}</Link>
      </Button>

      <div className="mt-16 flex flex-col items-center gap-2 border-t pt-8">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          {t("home:welcome.builtBy")}
        </span>
        <a
          href="https://nomadsoft.us"
          target="_blank"
          rel="noopener noreferrer"
          className="text-lg font-semibold text-primary underline-offset-4 hover:underline"
        >
          Nomadsoft
        </a>
        <span className="max-w-md text-xs text-muted-foreground">
          {t("home:welcome.tagline")}
        </span>
      </div>
    </div>
  );
}

export default function HomeContent() {
  const { t } = useTranslation("home");
  const { user, isLoaded } = useAuth();
  const fetchAnnouncements = useGetAnnouncementsService();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = useCallback(
    async (pageNum: number) => {
      setLoading(true);
      const { status, data } = await fetchAnnouncements({
        page: pageNum,
        limit: 10,
      });
      if (status === HTTP_CODES_ENUM.OK) {
        setAnnouncements((prev) =>
          pageNum === 1 ? data.data : [...prev, ...data.data]
        );
        setHasNextPage(data.hasNextPage);
      }
      setLoading(false);
    },
    [fetchAnnouncements]
  );

  useEffect(() => {
    if (user) {
      loadAnnouncements(1);
    }
  }, [loadAnnouncements, user]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadAnnouncements(nextPage);
  };

  // Not logged in — show the public welcome screen
  if (isLoaded && !user) {
    return <LoggedOutWelcome />;
  }

  // Still resolving auth state
  if (!isLoaded) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">{t("home:loading")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4">
      <div className="flex flex-col gap-6 pt-6 pb-6">
        <h1 className="text-3xl font-semibold" data-testid="home-title">
          {t("home:title")}
        </h1>
        <p className="text-muted-foreground">{t("home:description")}</p>

        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">
            {t("home:announcements.title")}
          </h2>

          {!loading && announcements.length === 0 && (
            <p className="py-4 text-center text-muted-foreground">
              {t("home:announcements.empty")}
            </p>
          )}

          {announcements.map((announcement) => (
            <AnnouncementFeedCard
              key={announcement.id}
              announcement={announcement}
            />
          ))}

          {hasNextPage && (
            <Button
              variant="outline"
              onClick={handleLoadMore}
              disabled={loading}
            >
              {loading ? "Loading..." : "Load More"}
            </Button>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/privacy-policy"
            className="text-primary underline-offset-4 underline"
          >
            {t("home:privacyPolicy")}
          </Link>
        </div>
      </div>
    </div>
  );
}
