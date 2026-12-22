import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Studio dashboard" };

export default async function AdminDashboardPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return (
    <div className="admin-dashboard-host">
      <iframe className="admin-dashboard-frame" title="Crochet Galleriaaa studio dashboard" src="/admin/index.html" />
    </div>
  );
}
