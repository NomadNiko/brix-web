import type { Metadata } from "next";
import MenuContent from "./menu-content";

export const metadata: Metadata = {
  title: "Cocktail Menu",
  description: "Browse our full cocktail recipe collection",
};

export default function Page() {
  return <MenuContent />;
}
