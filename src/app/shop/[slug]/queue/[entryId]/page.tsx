import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getQueueEntryStatus } from "@/lib/store/queue-store";
import { LiveQueueView } from "@/components/customer/LiveQueueView";

async function LiveQueueContent({
  params,
}: {
  params: Promise<{ slug: string; entryId: string }>;
}) {
  await connection();
  const { entryId } = await params;
  const data = await getQueueEntryStatus(entryId);

  if (!data) {
    notFound();
  }

  return (
    <LiveQueueView
      initialEntry={data.entry}
      initialShop={data.shop}
      initialService={data.service}
      initialAheadCount={data.aheadCount}
    />
  );
}

export default function CustomerLiveQueuePage({
  params,
}: {
  params: Promise<{ slug: string; entryId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading queue...
        </div>
      }
    >
      <LiveQueueContent params={params} />
    </Suspense>
  );
}
