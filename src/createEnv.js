import fs from 'fs';

export function generateEnvFile(envMap, path = '.env') {
  const lines = [];
  const keys = Object.keys(envMap);
  keys.sort((a, b) => {
    if (a === 'PORT') return -1;
    if (b === 'PORT') return 1;
    return a.localeCompare(b);
  });

  for (const k of keys) {
    const v = envMap[k];
    if (v === '') {
      lines.push(`${k}=`);
      lines.push(`# TODO: provide value for ${k}`);
    } else {
      lines.push(`${k}=${v}`);
    }
  }

  const content = lines.join('\n') + '\n';
  fs.writeFileSync(path, content, 'utf8');
  console.log(`\n✅ Created ${path} with ${keys.length} entries.`);
}
