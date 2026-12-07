/*
 * Copyright (C) 2026 Johan Pieterse / Plain Sailing Information Systems
 * Email: johan@plainsailingisystems.co.za
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Capture sends the API key to the configured server, so the address must be
 * HTTPS (plain http only for localhost) with no user name or password (audit
 * CAP-01). Reads serverUrlProblem() out of docs/index.html and checks it.
 * Run: node --test tests/
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
const src = html.match(/function serverUrlProblem\(server\) \{[\s\S]*?\n    \}\n/)[0];
const serverUrlProblem = new Function(`${src}; return serverUrlProblem;`)();

test('https servers are accepted', () => {
  assert.equal(serverUrlProblem('https://ric.theahg.co.za/api/ric/v1'), '');
});

test('plain http is refused for a remote server', () => {
  assert.match(serverUrlProblem('http://ric.theahg.co.za/api/ric/v1'), /https:\/\//);
});

test('plain http is accepted for localhost only', () => {
  assert.equal(serverUrlProblem('http://localhost:8000/api/ric/v1'), '');
  assert.equal(serverUrlProblem('http://127.0.0.1/api/ric/v1'), '');
});

test('user names, other schemes and half addresses are refused', () => {
  assert.notEqual(serverUrlProblem('https://me:secret@example.org/api/ric/v1'), '');
  assert.notEqual(serverUrlProblem('javascript:alert(1)'), '');
  assert.notEqual(serverUrlProblem('ftp://example.org/'), '');
  assert.notEqual(serverUrlProblem('example.org/api'), '');
});

test('the whole inline script still parses', () => {
  for (const [, code] of html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new Function(code));
  }
});
