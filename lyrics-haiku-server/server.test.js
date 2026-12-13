import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

const request = globalThis.fetch;
delete process.env.OPENAI_API_KEY;
const { app } = await import('./dist/server.js');
process.env.OPENAI_API_KEY = 'test-only';
const { app: configured } = await import('./dist/server.js?configured');

async function serve(t, api = app) {
  const server = api.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port;
}
function post(base, lyrics, origin) {
  return request(base + '/generate-haiku', {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(origin && {origin}) },
    body: JSON.stringify({ lyrics })
  });
}
test('serves UI files only', async t => {
  const base = await serve(t);
  for (const path of ['/', '/result.html', '/app.js', '/styles.css'])
    assert.equal((await request(base + path)).status, 200);
  for (const path of ['/.git/config', '/lyrics-haiku-server/server.js', '/.env'])
    assert.equal((await request(base + path)).status, 404);
});
test('rejects empty or oversized input and handles a missing key', async t => {
  const base = await serve(t);
  for (const value of ['', ' ', null, 'x'.repeat(16001)]) assert.equal((await post(base, value)).status, 400);
  assert.equal((await post(base, 'rain')).status, 503);
});
test('blocks requests from another site', async t => {
  assert.equal((await post(await serve(t, configured), 'rain', 'https://example.org')).status, 403);
});
test('returns a bilingual poem from a simulated provider', async t => {
  const poem = { haiku_english: 'rain', haiku_original: 'yağmur', emotions: { calm: 0.6 } };
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: JSON.stringify(poem) } }]
  }));
  const response = await post(await serve(t, configured), 'rain');
  assert.deepEqual(await response.json(), poem);
});
test('keeps provider errors private', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('private error', {status: 401}));
  const response = await post(await serve(t, configured), 'rain');
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'Generation failed' });
});

test('rejects malformed or out-of-range model scores', async t => {
  const { parsePoem } = await import('./dist/client/poem.js');
  for (const emotions of [null, {}, [], { joy: -0.1 }, { calm: 1.5 }, { hope: '0.1' }]) {
    assert.throws(() => parsePoem({haiku_english: 'rain', emotions}));
  }
});

test('deduplicates translations and ranks emotions', async () => {
  const { parsePoem, strongest } = await import('./dist/client/poem.js');
  const poem = parsePoem({haiku_english:'rain', haiku_original:' rain ', emotions:{joy:.2, hope:.6}});
  assert.equal(poem.haiku_original, null);
  assert.deepEqual(strongest(poem.emotions), [['hope', .6], ['joy', .2]]);
});
