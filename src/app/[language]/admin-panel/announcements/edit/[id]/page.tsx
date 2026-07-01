import type { Metadata } from "next";
import { getServerTranslation } from "@/services/i18n";
import EditAnnouncement from "./page-content";

type Props = {
  params: Promise<{ language: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { t } = await getServerTranslation(params.language, "announcements");

  return {
    title: t("edit.title"),
  };
}

export default function Page() {
  return <EditAnnouncement />;
}
