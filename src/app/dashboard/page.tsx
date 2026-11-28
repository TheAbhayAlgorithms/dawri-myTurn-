import { Suspense } from "react";
import { connection } from "next/server";
import { getDashboardState } from "@/lib/store/queue-store";
import { DashboardView } from "@/components/barber/DashboardView";

async function DashboardContent() {
  await connection();
  const state = await getDashboardState();
  return <DashboardView initialState={state} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
