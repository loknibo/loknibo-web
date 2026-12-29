import { type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { ProfileFieldRow } from "./profile-field-row";
import { VerificationBadge } from "./verification-badge";

// Callbacks handed to the edit and verification panels so they can return
// control to the row without owning the mode themselves.
export type ContactPanelControls = {
  // Abandon the panel and return to the resting view.
  onCancel: () => void;
  // Advance from editing to verification once a new value has been saved, or
  // close the verification panel once the contact is verified.
  onDone: () => void;
};

type ContactFieldCopy = {
  // Shown in place of a value when the contact is absent.
  missing: string;
  // Action that opens the editor when no value exists yet.
  add: string;
  // Action that opens the editor when a value already exists.
  change: string;
  // Action that opens verification for an existing, unverified value.
  verify: string;
  // Screen-reader-only name/announcement for the verified state.
  verifiedAnnouncement: string;
  // Visible label for the unverified state.
  unverified: string;
};

type ContactFieldProps = {
  label: string;
  // Raw stored value; `null` when the contact has not been added.
  value: string | null;
  // Presentation of the value (e.g. a formatted phone number). Defaults to the
  // raw value.
  displayValue?: string;
  verified: boolean;
  copy: ContactFieldCopy;
  // Renders the value editor; mounted while the row is in edit mode.
  renderEdit: (controls: ContactPanelControls) => ReactNode;
  // Renders the verification panel; mounted while the row is in verify mode.
  renderVerify: (controls: ContactPanelControls) => ReactNode;
};

type ContactFieldMode = "view" | "edit" | "verify";

export function ContactField({
  copy,
  displayValue,
  label,
  renderEdit,
  renderVerify,
  value,
  verified,
}: ContactFieldProps) {
  const [mode, setMode] = useState<ContactFieldMode>("view");
  const [announceVerified, setAnnounceVerified] = useState(false);
  const announceTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(announceTimeout.current), []);

  const hasValue = value !== null && value.trim().length > 0;
  const shownValue = displayValue ?? value ?? "";

  const editControls: ContactPanelControls = {
    onCancel: () => setMode("view"),
    // A saved value flows straight into verification.
    onDone: () => setMode("verify"),
  };

  const verifyControls: ContactPanelControls = {
    onCancel: () => setMode("view"),
    onDone: () => {
      setMode("view");
      setAnnounceVerified(true);
      clearTimeout(announceTimeout.current);
      announceTimeout.current = setTimeout(() => setAnnounceVerified(false), 4000);
    },
  };

  const footer =
    mode === "edit"
      ? renderEdit(editControls)
      : mode === "verify"
        ? renderVerify(verifyControls)
        : null;

  return (
    <ProfileFieldRow footer={footer} label={label}>
      <div className="flex flex-col items-start gap-1.5 sm:items-end">
        {hasValue ? (
          <span className="text-sm break-all text-foreground">{shownValue}</span>
        ) : (
          <span className="text-sm text-muted-foreground">{copy.missing}</span>
        )}
        {mode === "view" ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:justify-end">
            {hasValue ? (
              <>
                <VerificationBadge
                  unverifiedLabel={copy.unverified}
                  verified={verified}
                  verifiedLabel={copy.verifiedAnnouncement}
                />
                {!verified ? (
                  <Button
                    onClick={() => setMode("verify")}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {copy.verify}
                  </Button>
                ) : null}
                <Button onClick={() => setMode("edit")} size="sm" type="button" variant="ghost">
                  {copy.change}
                </Button>
              </>
            ) : (
              <Button onClick={() => setMode("edit")} size="sm" type="button" variant="outline">
                {copy.add}
              </Button>
            )}
          </div>
        ) : null}
      </div>
      <p aria-live="polite" className="sr-only" role="status">
        {announceVerified ? copy.verifiedAnnouncement : ""}
      </p>
    </ProfileFieldRow>
  );
}
