import { type ReactNode, useEffect, useRef, useState } from "react";

import { PencilEdit02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import { ProfileFieldRow } from "./profile-field-row";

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
  // Action that opens the editor when no value exists yet.
  add: string;
  // Accessible name for the edit icon shown beside an existing value.
  change: string;
  // Action that opens verification for an existing, unverified value.
  verify: string;
  // Visible label shown beside an unverified value.
  unverified: string;
  // Screen-reader announcement made once the contact becomes verified.
  verifiedAnnouncement: string;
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
  const isView = mode === "view";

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
      <div className="flex flex-col items-start gap-2 sm:items-end">
        {hasValue ? (
          <div className="flex min-w-0 items-center gap-1">
            <span className="min-w-0 text-sm break-all text-foreground">{shownValue}</span>
            {isView ? (
              <Button
                aria-label={copy.change}
                className="text-muted-foreground"
                onClick={() => setMode("edit")}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <Icon aria-hidden="true" icon={PencilEdit02Icon} />
              </Button>
            ) : null}
          </div>
        ) : isView ? (
          <Button onClick={() => setMode("edit")} size="sm" type="button" variant="outline">
            {copy.add}
          </Button>
        ) : null}
        {isView && hasValue && !verified ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{copy.unverified}</span>
            <Button onClick={() => setMode("verify")} size="xs" type="button" variant="outline">
              {copy.verify}
            </Button>
          </div>
        ) : null}
      </div>
      <p aria-live="polite" className="sr-only" role="status">
        {announceVerified ? copy.verifiedAnnouncement : ""}
      </p>
    </ProfileFieldRow>
  );
}
