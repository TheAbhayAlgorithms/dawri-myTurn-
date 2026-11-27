import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getShopBySlug } from "@/lib/store/queue-store";
import { ShopView } from "@/components/customer/ShopView";

async function ShopPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const data = await getShopBySlug(slug);

  if (!data) {
    notFound();
  }

  return (
    <ShopView
      shop={data.shop}
      services={data.services}
      waitingCount={data.waitingCount}
      nowServingNumber={data.nowServingNumber}
    />
  );
}

export default function ShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading shop...
        </div>
      }
    >
      <ShopPageContent params={params} />
    </Suspense>
  );
}
