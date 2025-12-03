#!/usr/bin/env node

import path from 'path';
import fs from 'fs';
import readline from 'readline';
import { scanForEnvVars } from '../src/scan.js';
import { generateEnvFile } from '../src/createEnv.js';
import { runValidation } from '../src/validator.js';

const cwd = process.cwd();
const envPath = path.join(cwd, '.env');

const args = process.argv.slice(2);
const force = args.includes('--force') || args.includes('-f');
const showDetectedOnly = args.includes('--dry') || args.includes('-d');

console.log('\n🔎 env-genius — scanning project for environment variables...\n');

if (fs.existsSync(envPath) && !force) {
  console.log('✔ .env already exists in this folder. Run with --force to overwrite or remove .env first.');
  process.exit(0);
}

const vars = scanForEnvVars(cwd);

if (!Object.keys(vars).length) {
  console.log('⚠️  No environment variables detected in the project files.');
  console.log('→ Try running with --dry to see debug output or add files using process.env.KEY patterns.');
  process.exit(0);
}

console.log('Found the following variables:');
for (const [k, v] of Object.entries(vars)) {
  console.log(` - ${k} = ${v === '' ? '<no default>' : v}`);
}

if (showDetectedOnly) {
  console.log('\n(dry run) no file will be written. Use no flag to generate .env, or --force to overwrite existing .env.');
  process.exit(0);
}

// validate suggestions
const report = runValidation(vars);
if (report.issues.length) {
  console.log('\nValidation notes:');
  report.issues.forEach(i => console.log(` - ${i}`));
}

// Confirm generation when not forced and running in interactive TTY
if (!force && process.stdout.isTTY) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('\nCreate .env with detected keys? (Y/n) ', answer => {
    rl.close();
    const ok = answer.trim() === '' || /^(y|yes)$/i.test(answer.trim());
    if (!ok) {
      console.log('Aborted by user.');
      process.exit(0);
    }
    generateEnvFile(vars, envPath);
  });
} else {
  // non-interactive or forced
  generateEnvFile(vars, envPath);
}
