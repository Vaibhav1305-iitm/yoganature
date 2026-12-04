import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminSnapshot } from "@/lib/admin-snapshot";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";

async function AdminGate() {
  await io();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const snapshot = getAdminSnapshot(session.email);
  return <AdminWorkspace initialData={snapshot} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div
          data-theme="light"
          className="yn-admin flex min-h-screen items-center justify-center text-xs"
        >
          Loading admin console...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
