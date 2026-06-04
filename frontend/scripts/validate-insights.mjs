import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const dir = dirname(fileURLToPath(import.meta.url));
const path = join(dir, "../src/data/insights.json");
const data = JSON.parse(readFileSync(path, "utf8"));

const checks = [
  ["kpis.portfolio_health_score", data.kpis?.portfolio_health_score > 0],
  ["kpis.total_work_orders", data.kpis?.total_work_orders >= 1000],
  ["unit_risk_predictions", Array.isArray(data.unit_risk_predictions) && data.unit_risk_predictions.length > 0],
  ["graph.visualization.nodes", data.graph?.visualization?.nodes?.length > 0],
  ["recommendations", Array.isArray(data.recommendations) && data.recommendations.length > 0],
];

let failed = 0;
for (const [name, ok] of checks) {
  if (!ok) {
    console.error(`✗ ${name}`);
    failed++;
  } else {
    console.log(`✓ ${name}`);
  }
}

if (failed > 0) process.exit(1);
console.log("\nAll insights validation checks passed.");
