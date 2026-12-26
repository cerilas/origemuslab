import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ResetPasswordView } from "@/components/views/ResetPasswordView";

export const metadata: Metadata = {
  title: "Reset Password",
};

export default function ResetPasswordPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Password Reset" />}>
        <ResetPasswordView />
      </Suspense>
    </SiteShell>
  );
}
