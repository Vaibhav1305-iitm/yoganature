import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

async function LoginGate() {
  await io();
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminLoginClient />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div
          data-theme="light"
          className="yn-admin flex min-h-screen items-center justify-center text-xs"
        >
          Loading sign-in...
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
