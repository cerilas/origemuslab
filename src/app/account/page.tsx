import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { AccountView } from "@/components/views/AccountView";
import { getMemberFromSession } from "@/lib/member-auth";

export const metadata: Metadata = {
  title: "Account & Profile",
};

async function AccountContent() {
  await connection();
  const member = await getMemberFromSession();
  return <AccountView initialMember={member} />;
}

export default function AccountPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Account" />}>
        <AccountContent />
      </Suspense>
    </SiteShell>
  );
}
