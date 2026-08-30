import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Super Admin Login Preview",
  robots: { index: false, follow: false, noarchive: true },
};

export default function AdminLoginPreviewLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (process.env.NODE_ENV !== "development") notFound();
  return children;
}
