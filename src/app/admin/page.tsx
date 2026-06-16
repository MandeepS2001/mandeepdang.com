import { isAuthenticated } from "@/lib/auth";
import { getContent } from "@/lib/content.server";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default async function AdminPage() {
  const authed = await isAuthenticated();
  if (!authed) {
    return <AdminLogin production={process.env.NODE_ENV === "production"} />;
  }
  const content = getContent();
  return <AdminDashboard initialContent={content} />;
}
