import type { UnitRisk } from "@/lib/api";

export function exportUnitsCsv(units: UnitRisk[], filename = "at-risk-units.csv") {
  const top = [...units].sort((a, b) => b.risk_score - a.risk_score).slice(0, 20);
  const headers = [
    "unit_id",
    "property_id",
    "building_id",
    "predicted_issue",
    "risk_score",
    "horizon_days",
    "total_prior_orders",
  ];
  const rows = top.map((u) =>
    [
      u.unit_id,
      u.property_id,
      u.building_id,
      u.predicted_issue,
      u.risk_score,
      u.horizon_days,
      u.total_prior_orders,
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportUnitsPdf(units: UnitRisk[]) {
  const top = [...units].sort((a, b) => b.risk_score - a.risk_score).slice(0, 20);
  const html = `
<!DOCTYPE html><html><head><title>At-Risk Units Report</title>
<style>
  body { font-family: system-ui, sans-serif; padding: 32px; color: #111; }
  h1 { font-size: 20px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
  th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
  th { background: #f1f5f9; }
</style></head><body>
  <h1>Maintenance Intelligence Graph — Top 20 At-Risk Units</h1>
  <p>Generated ${new Date().toLocaleString()}</p>
  <table>
    <thead><tr>
      <th>Unit</th><th>Property</th><th>Building</th><th>Predicted Issue</th><th>Risk %</th>
    </tr></thead>
    <tbody>
      ${top
        .map(
          (u) => `<tr>
        <td>${u.unit_id}</td>
        <td>${u.property_id}</td>
        <td>${u.building_id}</td>
        <td>${u.predicted_issue}</td>
        <td>${u.risk_score}</td>
      </tr>`
        )
        .join("")}
    </tbody>
  </table>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
  w.print();
}
