import * as fs from "fs";
import * as path from "path";

const files = fs.readFileSync("data/sample_50_files.txt", "utf-8").split("\n").filter(f => f.trim());
const rawKeys = new Map<string, number>();

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, "utf-8");
  // Simple heuristic: find lines starting with | (markdown table rows)
  // and extract the first column.
  const lines = content.split("\n");
  lines.forEach(line => {
    if (line.trim().startsWith("|")) {
      const parts = line.split("|");
      if (parts.length > 2) {
        let label = parts[1].trim();
        // Skip header styling and numbers
        if (label === "Metric" || label === "Item" || label === "Description" || /^[0-9.-]+$/.test(label) || line.includes("---")) {
          return;
        }
        // Clean up bold tags etc
        label = label.replace(/\*\*|\*/g, "").trim();
        if (label.length > 3) {
          rawKeys.set(label, (rawKeys.get(label) || 0) + 1);
        }
      }
    }
  });
});

const sortedKeys = Array.from(rawKeys.entries())
  .sort((a, b) => b[1] - a[1]) // Sort by frequency
  .map(([k, count]) => `${k} (${count})`);

fs.writeFileSync("data/raw_found_keys.txt", sortedKeys.join("\n"));
console.log(`Successfully scanned 50 files and found ${rawKeys.size} unique raw keys.`);
console.log("Top 20 raw keys found:");
console.log(sortedKeys.slice(0, 20).join("\n"));
