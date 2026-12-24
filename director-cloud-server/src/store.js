/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

function atomic(file, data) {
  const tmp = file + '.' + randomUUID() + '.tmp';
  const fd = fs.openSync(tmp, 'wx', 0o600);
  try {
    try {
      fs.writeFileSync(fd, data);
      fs.fsyncSync(fd);
    } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, file);
    if (process.platform !== 'win32') {
      const dir = fs.openSync(path.dirname(file), 'r');
      try { fs.fsyncSync(dir); } finally { fs.closeSync(dir); }
    }
  } finally { fs.rmSync(tmp, { force: true }); }
}

// Each numbered WAL record is one committed batch. A checkpoint covers all prior records.
// Transactions contain no await, so competing requests cannot interleave a check and commit.
function openStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const journal = path.join(dir, 'wal');
  fs.mkdirSync(journal, { recursive: true });
  const file = path.join(dir, 'state.json');
  const checkpoint = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { seq: 0, tables: {} };
  let seq = checkpoint.seq;
  const tables = new Map(Object.entries(checkpoint.tables).map(([key, rows]) => [key, new Map(rows)]));
  function table(name) {
    if (!tables.has(name)) tables.set(name, new Map());
    return tables.get(name);
  }
  function apply(ops) {
    for (const [name, id, value] of ops) {
      if (value == null) table(name).delete(id);
      else table(name).set(id, value);
    }
  }
  const logs = () => fs.readdirSync(journal).filter(n => /^\d+\.json$/.test(n)).sort();
  for (const name of logs()) {
    const rev = parseInt(name, 10);
    if (rev <= seq) continue;
    if (rev !== seq + 1) throw Error('Incomplete metadata journal');
    apply(JSON.parse(fs.readFileSync(path.join(journal, name))));
    seq = rev;
  }
  function commit(...ops) {
    if (seq && seq % 64 === 0) {
      const saved = Object.fromEntries([...tables].map(([key, rows]) => [key, [...rows]]));
      atomic(file, JSON.stringify({ seq, tables: saved }));
      for (const name of logs()) fs.unlinkSync(path.join(journal, name));
    }
    atomic(path.join(journal, String(seq + 1).padStart(16, '0') + '.json'), JSON.stringify(ops));
    apply(ops);
    seq++;
  }
  return { table, commit };
}
module.exports = { openStore, atomic };
