import { Suspense } from "react";
import { connection } from "next/server";
import { getShopBySlug } from "@/lib/store/queue-store";
import { JoinForm } from "@/components/customer/JoinForm";

async function ShopPageContent() {
  await connection();
  const data = await getShopBySlug();
  return <JoinForm shop={data.shop} />;
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading...
        </div>
      }
    >
      <ShopPageContent />
    </Suspense>
  );
}
