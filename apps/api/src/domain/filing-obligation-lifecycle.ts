export type FilingObligationStatus = "planned" | "in_progress" | "ready" | "submitted" | "waived";

const allowedTransitions: Record<FilingObligationStatus, readonly FilingObligationStatus[]> = {
  planned: ["in_progress", "waived"],
  in_progress: ["ready", "waived"],
  ready: ["in_progress", "submitted", "waived"],
  submitted: [],
  waived: []
};

export function canTransitionFilingObligationStatus(
  current: FilingObligationStatus,
  next: FilingObligationStatus
): boolean {
  return current === next || allowedTransitions[current].includes(next);
}
