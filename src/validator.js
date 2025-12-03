export function runValidation(envMap) {
  const issues = [];
  for (const k of Object.keys(envMap)) {
    if (k !== k.toUpperCase()) issues.push(`Key '${k}' is not uppercase. Consider using uppercase names.`);
    if (k.includes('-')) issues.push(`Key '${k}' contains a hyphen. Use underscores instead.`);
  }

  for (const [k, v] of Object.entries(envMap)) {
    if (typeof v === 'string' && v.length > 20 && /[A-Za-z0-9-_]{20,}/.test(v)) {
      issues.push(`Value for ${k} looks long and secret-like. Make sure you don't commit real secrets.`);
    }
  }

  return { issues };
}
