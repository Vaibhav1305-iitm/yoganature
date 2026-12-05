import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "YogaNature Admin",
  description: "Content, courses, and community management console for YogaNature.net.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
