import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const email = await getAdmin();
  if (!email) redirect("/admin/login");
  return <AdminApp email={email} />;
}
