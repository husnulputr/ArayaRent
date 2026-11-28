import { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";

// Opt administrative dashboard segments out of instant navigation validation
export const instant = false;

export const metadata: Metadata = {
  title: "Admin Panel — ArayaRent",
  description:
    "Sistem Informasi Pengelolaan Rental Busana Adat Bugis-Makassar & Gaun Pesta Araya Official Makassar.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
