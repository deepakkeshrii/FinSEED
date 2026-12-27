import { DATA_PROVENANCE_LABEL, type DataProvenance } from "@finseed/shared-types";

/**
 * Required prop, not optional: ARCHITECTURE.md §7 treats "every price is labeled" as a
 * hard constraint, enforced here by making provenance impossible to omit by accident.
 */
export function DataProvenanceBadge({ provenance }: { provenance: DataProvenance }) {
  return (
    <span className="fs-provenance-badge" data-provenance={provenance}>
      {DATA_PROVENANCE_LABEL[provenance]}
    </span>
  );
}
