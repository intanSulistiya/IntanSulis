import type { Metadata } from "next";
import PlayView from "@/components/play/PlayView";

export const metadata: Metadata = {
  title: "Play - Intan Sulistiya",
  alternates: { canonical: "/play" },
};

export default function PlayPage() {
  return <PlayView />;
}
