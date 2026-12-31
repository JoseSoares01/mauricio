import type { Metadata } from "next";
import localFont from "next/font/local";

const inter = localFont({
  src: "../../fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Painel Admin | Maurício Soares",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.className} admin-root`}>{children}</div>;
}
