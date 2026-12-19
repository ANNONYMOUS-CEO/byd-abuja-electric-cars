import ServiceFlow from "@/components/ServiceFlow";
import { getJSON } from "@/lib/server";

export const metadata = { title: "Book a service" };

export default async function BookService({ searchParams }: { searchParams: { owner?: string } }) {
  const cars = await getJSON<{ model: string }[]>("/public/vehicles", []);
  const models = Array.from(new Set(cars.map((c) => c.model)));
  return <ServiceFlow models={models} ownerFirst={searchParams.owner === "1"} />;
}
