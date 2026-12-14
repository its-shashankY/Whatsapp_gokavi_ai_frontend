"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { updatePatientNotes } from "@/lib/api";

export function PatientNotesCard({
  patientId,
  notes,
  onChanged,
}: {
  patientId: string;
  notes: string | null;
  onChanged?: (notes: string) => void;
}) {
  const [draft, setDraft] = useState(notes ?? "");
  const [saved, setSaved] = useState(notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = draft !== saved;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const result = await updatePatientNotes(patientId, draft);
      setSaved(result);
      onChanged?.(result);
    } catch {
      // Keep the draft as-is on failure — staff shouldn't lose what they
      // typed just because the save request failed.
      setError("Failed to save note. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_24px_rgba(7,2,53,0.04)] border border-surface-variant">
      <h3 className="font-button text-button text-primary mb-4">Notes</h3>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={1000}
        rows={4}
        placeholder="Add a note about this patient..."
        className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-container-low text-sm resize-y focus:outline-none focus:ring-2 focus:ring-secondary"
      />
      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-on-surface-variant">{draft.length}/1000</p>
        <Button type="button" onClick={handleSave} disabled={!dirty || saving} className="px-4 py-1.5">
          {saving ? "Saving…" : "Save note"}
        </Button>
      </div>
      {error && <p className="text-sm text-error mt-2">{error}</p>}
    </div>
  );
}
