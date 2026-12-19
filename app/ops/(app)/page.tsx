"use client";
import ManagerHome from "@/components/ManagerHome";
import { SalesHome, ServiceHome, TechHome } from "@/components/RoleHomes";
import { useStaff } from "@/store/auth";

// Each role lands on a home screen built around their job.
export default function Home() {
  const role = useStaff((s) => s.user?.role);
  if (role === "md" || role === "manager") return <ManagerHome />;
  if (role === "sales") return <SalesHome />;
  if (role === "technician") return <TechHome />;
  return <ServiceHome />;
}
