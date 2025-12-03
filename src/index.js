import { scanForEnvVars } from './scan.js';
import { generateEnvFile } from './createEnv.js';
import { runValidation } from './validator.js';

export function detectAndCreate({ cwd = process.cwd(), write = true, path = '.env' } = {}) {
  const vars = scanForEnvVars(cwd);
  const report = runValidation(vars);
  if (write) generateEnvFile(vars, path);
  return { vars, report };
}
