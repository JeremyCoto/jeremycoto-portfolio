"use client";

import { useEffect, useState } from "react";
import { CheckIcon, EnvelopeIcon, ExclamationCircleIcon, Square2StackIcon } from "@heroicons/react/24/outline";

import { PANEL_WIDTH_CLASS, PanelRow } from "@/components/floating-nav/panel-row";
import { mailtoHref, SITE } from "@/content/site";
import { cn } from "@/lib/utils";

const FEEDBACK_MS = 2000;

const COPY_STATES = {
  idle: { icon: Square2StackIcon, text: "Copy email" },
  copied: { icon: CheckIcon, text: "Email copied" },
  failed: { icon: ExclamationCircleIcon, text: "Select the email to copy it" },
} as const;

export function ContactPanel() {
  const [copyState, setCopyState] = useState<keyof typeof COPY_STATES>("idle");
  const { icon, text } = COPY_STATES[copyState];

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopyState("copied");
    } catch {
      // Sin permiso o sin HTTPS: el correo sigue visible y se puede seleccionar.
      setCopyState("failed");
    }
  }

  return (
    <div className={cn(PANEL_WIDTH_CLASS, "flex flex-col gap-0.5")}>
      <div className="px-3 pt-2 pb-2.5">
        <p className="text-xs text-muted-foreground">Email</p>
        <p className="text-sm font-semibold break-all text-foreground select-all">{SITE.email}</p>
      </div>
      <PanelRow icon={icon} onClick={() => void copyEmail()}>
        {text}
      </PanelRow>
      <PanelRow icon={EnvelopeIcon} href={mailtoHref()}>
        Send an email
      </PanelRow>
      <span role="status" className="sr-only">
        {copyState === "idle" ? "" : text}
      </span>
    </div>
  );
}
