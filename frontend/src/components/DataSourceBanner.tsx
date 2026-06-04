import dataMeta from "@/data/data_meta.json";

export function DataSourceBanner() {
  if (!dataMeta.is_validated_sample) return null;

  return (
    <div className="mb-4 rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/5 px-4 py-2.5 text-center text-xs text-[#94A3B8]">
      <span className="font-medium text-[#22C55E]">{dataMeta.validated_sample_label}</span>
      {" · "}
      {dataMeta.validated_records.toLocaleString()} records · {dataMeta.validated_source}
    </div>
  );
}
