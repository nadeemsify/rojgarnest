const fs = require('node:fs');

const source = fs.readFileSync(process.argv[2], 'utf8');
const match = source.match(/var StationsData="([\s\S]*?)";var sStationsData/);
if (!match) throw new Error('Station data was not found');
const fields = match[1].split(',');
const seen = new Set();
const stations = [];
for (let index = 0; index + 1 < fields.length; index += 2) {
  const code = fields[index];
  const name = fields[index + 1];
  if (!/^[A-Z0-9]{1,5}$/.test(code) || !/[A-Za-z]/.test(name) || seen.has(code)) continue;
  seen.add(code);
  stations.push([code, name]);
}
fs.writeFileSync(process.argv[3], JSON.stringify(stations));
console.log(`Saved ${stations.length} stations`);
