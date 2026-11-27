import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDashboardState } from "@/lib/store/queue-store";
import { DashboardView } from "@/components/barber/DashboardView";

async function DashboardContent() {
  await connection();
  const data = await getDashboardState("abu-khaled-barbers");
  if (!data) notFound();

  return (
    <DashboardView
      initialShop={data.shop}
      initialServices={data.services}
      initialEntries={data.entries}
      initialStats={data.stats}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
