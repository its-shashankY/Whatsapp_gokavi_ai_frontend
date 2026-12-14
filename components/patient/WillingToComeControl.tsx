"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { updateWillingToCome } from "@/lib/api";

type Value = "unset" | "yes" | "no";

function toValue(willingToCome: boolean | null): Value {
  if (willingToCome === true) return "yes";
  if (willingToCome === false) return "no";
  return "unset";
}

const LABEL: Record<Value, string> = {
  unset: "Willing to come: not set",
  yes: "Willing to come: Yes",
  no: "Willing to come: No",
};

// Own fixed color per state, same convention as FollowUpStatusControl.
const STYLES: Record<Value, string> = {
  unset: "bg-gray-200 text-gray-700",
  yes: "bg-green-100 text-green-800",
  no: "bg-red-100 text-red-800",
};

export function WillingToComeControl({
  patientId,
  willingToCome,
  onChanged,
}: {
  patientId: string;
  willingToCome: boolean | null;
  onChanged?: (willingToCome: boolean) => void;
}) {
  const [current, setCurrent] = useState<Value>(toValue(willingToCome));
  const [saving, setSaving] = useState(false);

  async function handleChange(next: Value) {
    if (next === "unset") return; // staff can only move forward to Yes/No, not back to unset
    const previous = current;
    setCurrent(next);
    setSaving(true);
    try {
      const value = next === "yes";
      await updateWillingToCome(patientId, value);
      onChanged?.(value);
    } catch {
      setCurrent(previous);
    } finally {
      setSaving(false);
    }
  }

  return (
    <select
      value={current}
      disabled={saving}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onChange={(e) => handleChange(e.target.value as Value)}
      className={cn(
        "text-xs font-semibold px-2 py-1 rounded-md border-0 cursor-pointer",
        "focus:outline-none focus:ring-2 focus:ring-secondary",
        saving && "opacity-60 cursor-wait",
        STYLES[current],
      )}
      aria-label="Willing to come"
    >
      {current === "unset" && <option value="unset">{LABEL.unset}</option>}
      <option value="yes">{LABEL.yes}</option>
      <option value="no">{LABEL.no}</option>
    </select>
  );
}
