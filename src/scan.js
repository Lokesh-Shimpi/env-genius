import fs from 'fs';
import path from 'path';

const FILE_EXT = ['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs'];

function isTextFile(filename) {
  return FILE_EXT.some(ext => filename.endsWith(ext));
}

function readFileSafe(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    return '';
  }
}

export function scanForEnvVars(rootDir) {
  const collected = {};

  function walk(dir) {
    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const d of list) {
      const name = d.name;
      if (name === 'node_modules' || name === '.git' || name === 'dist' || name === 'build') continue;

      const full = path.join(dir, name);
      if (d.isDirectory()) {
        walk(full);
        continue;
      }

      if (!isTextFile(name)) continue;

      const content = readFileSafe(full);
      parseFile(content, collected);
    }
  }

  walk(rootDir);
  return collected;
}

function parseFile(content, store) {
  if (!content) return;
  let match;

  const re_env_quoted = /process\.env\.([A-Za-z0-9_]+)\s*\|\|\s*(['\"])([^'\"]*?)\2/g;
  while ((match = re_env_quoted.exec(content))) {
    const key = match[1];
    const def = match[3];
    if (!(key in store)) store[key] = def;
  }

  const re_env_num = /process\.env\.([A-Za-z0-9_]+)\s*\|\|\s*([0-9]+)/g;
  while ((match = re_env_num.exec(content))) {
    const key = match[1];
    const def = match[2];
    if (!(key in store)) store[key] = def;
  }

  const re_env_bracket = /process\.env\[['\"]([A-Za-z0-9_]+)['\"]\]/g;
  while ((match = re_env_bracket.exec(content))) {
    const key = match[1];
    if (!(key in store)) store[key] = '';
  }

  const re_env_simple = /process\.env\.([A-Za-z0-9_]+)/g;
  while ((match = re_env_simple.exec(content))) {
    const key = match[1];
    if (!(key in store)) store[key] = '';
  }

  const re_const_port = /(const|let|var)\s+([A-Za-z0-9_]+)\s*=\s*([0-9]{2,5})/g;
  while ((match = re_const_port.exec(content))) {
    const name = match[2];
    const num = match[3];
    if (/port/i.test(name)) {
      const key = 'PORT';
      if (!(key in store)) store[key] = num;
    }
  }

  const re_listen = /(listen|listen\()\s*\(\s*([0-9]{2,5})\s*\)/g;
  while ((match = re_listen.exec(content))) {
    const num = match[2];
    if (!('PORT' in store)) store['PORT'] = num;
  }

  const re_mongo = /mongoose\.connect\(\s*(['\"])(mongodb:\/\/[^'\"]+)\1/g;
  if ((match = re_mongo.exec(content))) {
    if (!('MONGO_URI' in store)) store['MONGO_URI'] = match[2];
  }
}
