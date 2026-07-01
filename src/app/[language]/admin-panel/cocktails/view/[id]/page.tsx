import type { Metadata } from "next";
import ViewCocktail from "./page-content";

export const metadata: Metadata = {
  title: "View Cocktail",
};

export default function Page() {
  return <ViewCocktail />;
}
