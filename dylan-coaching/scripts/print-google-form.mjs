// Lists a Google Form's questions with their entry IDs and options, so
// src/content/application-form.ts can be kept in sync with the real form.
// Usage: node scripts/print-google-form.mjs <form viewform url>
const url = process.argv[2];
if (!url) {
  console.error("Usage: node scripts/print-google-form.mjs <google form url>");
  process.exit(1);
}
const html = await (await fetch(url)).text();
const match = html.match(/FB_PUBLIC_LOAD_DATA_ = (.*?);<\/script>/s);
if (!match) {
  console.error("Could not read the form. Is it public?");
  process.exit(1);
}
const data = JSON.parse(match[1]);
const types = { 0: "short answer", 1: "paragraph", 2: "multiple choice", 3: "dropdown", 4: "checkboxes" };
console.log(`${data[1][8] ?? data[3]}\n`);
for (const q of data[1][1]) {
  const input = q[4]?.[0];
  if (!input) continue;
  console.log(`entry.${input[0]}  ${input[2] ? "(required)" : "(optional)"}  [${types[q[3]] ?? q[3]}]  ${q[1]}`);
  for (const option of input[1] ?? []) console.log(`    - ${option[0]}`);
}
