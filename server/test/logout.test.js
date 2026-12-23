const { test, before, after, mock } = require('node:test');
const assert = require('node:assert');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';

const auth = require('../src/middlewares/auth');
const usersController = require('../src/controllers/users');

let server;
let url;

before(async () => {
    mock.method(console, 'error', () => {});

    const app = express();
    app.use(auth());
    app.use('/users', usersController);

    await new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve);
    });
    url = `http://127.0.0.1:${server.address().port}/users/logout`;
});

after(() => {
    server.closeAllConnections();
    server.close();
    mock.restoreAll();
});

test('logout without a token returns 401', async () => {
    const res = await fetch(url);

    assert.strictEqual(res.status, 401);
});

test('logout with a token returns 204 and the token stops working', async () => {
    const token = jwt.sign({ _id: '1', email: 'a@example.com' }, 'test-secret', { expiresIn: '1d' });
    const headers = { 'x-authorization': token };

    assert.strictEqual((await fetch(url, { headers })).status, 204);
    assert.strictEqual((await fetch(url, { headers })).status, 401);
});
