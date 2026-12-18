const test = require('node:test');
const assert = require('node:assert/strict');
const { app } = require('../index');

test('GET / mengembalikan teks sambutan status 200', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/`);
    const body = await res.text();
    assert.equal(res.status, 200);
    assert.match(body, /Halo dari latihan-dependensi-build/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /health mengembalikan JSON status ok', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, { status: 'ok' });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
