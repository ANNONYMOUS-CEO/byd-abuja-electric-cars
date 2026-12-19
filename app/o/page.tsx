import { redirect } from "next/navigation";

export default function OwnerLookup({ searchParams }: { searchParams: { id?: string } }) {
  const id = (searchParams.id || "").replace(/\s+/g, "").toUpperCase();
  redirect(id ? `/o/${encodeURIComponent(id)}` : "/service");
}
