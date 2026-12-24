/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const crypto = require('node:crypto');
function key(passphrase, salt) {
  if (typeof passphrase !== 'string' || !passphrase) throw Error('请输入保险库密码');
  return crypto.scryptSync(passphrase, salt, 32, { N: 16384, r: 8, p: 1 });
}
function encryptVault(payload, passphrase) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(passphrase, salt), iv);
  const bytes = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return { version: 1, kdfSalt: salt.toString('base64'), iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'), ciphertext: bytes.toString('base64'), meta: { savedAt: Date.now() } };
}
function decryptVault(bundle, passphrase) {
  try {
    const decode = name => Buffer.from(bundle[name], 'base64');
    if (bundle.version !== 1 || decode('kdfSalt').length !== 16 || decode('iv').length !== 12) throw Error();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(passphrase, decode('kdfSalt')), decode('iv'), { authTagLength: 16 });
    decipher.setAuthTag(decode('authTag'));
    return JSON.parse(Buffer.concat([decipher.update(decode('ciphertext')), decipher.final()]));
  } catch { throw Error('保险库密码错误或数据已损坏'); }
}
module.exports = { encryptVault, decryptVault };
