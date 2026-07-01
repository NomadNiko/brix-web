export type AnnouncementPoster = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
};

export type Announcement = {
  id: string;
  title: string;
  message: string;
  poster: AnnouncementPoster;
  imageUrl?: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
};
