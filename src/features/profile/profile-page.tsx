import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { AddressSection } from "./components/address-section";
import { AvatarField } from "./components/avatar-field";
import { DeleteAccountSection } from "./components/delete-account-section";
import { EmailField } from "./components/email-field";
import { FullNameField } from "./components/full-name-field";
import { PhoneField } from "./components/phone-field";
import { WorkspaceSection } from "./components/workspace-section";
import { useProfileQuery } from "./hooks/use-profile";

export function ProfilePage() {
  const { t } = useTranslation(["profile", "common"]);
  const { data: profile, error, isLoading, refetch } = useProfileQuery();

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("profile:settings.heading")}
        </h1>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground sm:text-base">
          {t("profile:settings.subheading")}
        </p>
      </header>

      {isLoading ? (
        <ProfileCardSkeleton label={t("common:loading")} />
      ) : error || !profile ? (
        <ErrorState
          action={{ label: t("profile:settings.errors.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("profile:settings.errors.load")}
          onDismiss={() => void refetch()}
          title={t("profile:settings.errors.loadTitle")}
        />
      ) : (
        <>
          <Card className="gap-0 py-0">
            <div className="divide-y divide-border">
              <AvatarField avatarUrl={profile.avatarUrl} name={profile.fullName} />
              <FullNameField fullName={profile.fullName} />
              <EmailField email={profile.email} />
              <PhoneField phone={profile.phone} />
            </div>
          </Card>
          <AddressSection address={profile.address} />
          <WorkspaceSection />
          <DeleteAccountSection />
        </>
      )}
    </section>
  );
}

function ProfileCardSkeleton({ label }: { label: string }) {
  return (
    <Card aria-busy="true" className="gap-0 py-0" role="status">
      <span className="sr-only">{label}</span>
      <div className="divide-y divide-border">
        {[0, 1, 2, 3].map((row) => (
          <div className="flex items-center justify-between gap-6 px-5 py-5 sm:px-6" key={row}>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-9 w-40 rounded-xl" />
          </div>
        ))}
      </div>
    </Card>
  );
}
