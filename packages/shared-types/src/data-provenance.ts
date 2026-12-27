/**
 * Every price or market figure rendered anywhere in FinSEED must carry one of these.
 * LIVE is intentionally unused by any current module — see ARCHITECTURE.md §7: it stays in
 * the enum so "we have no live feed" is an explicit, auditable fact, not a silent omission.
 */
export const DataProvenance = {
  LIVE: "LIVE",
  DELAYED: "DELAYED",
  HISTORICAL: "HISTORICAL",
  SIMULATED: "SIMULATED",
} as const;

export type DataProvenance = (typeof DataProvenance)[keyof typeof DataProvenance];

export const DATA_PROVENANCE_LABEL: Record<DataProvenance, string> = {
  LIVE: "Live",
  DELAYED: "Delayed",
  HISTORICAL: "Historical",
  SIMULATED: "Simulated",
};
