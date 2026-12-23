const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';

const User = require('../src/models/User');
const api = require('../src/services/user');

const servicePath = path.join(__dirname, '../src/services/user.js');

afterEach(() => mock.restoreAll());

async function login() {
    const user = new User({ email: 'a@example.com', hashedPassword: await bcrypt.hash('pass', 4) });
    mock.method(User, 'findOne', async () => user);
    return api.login('a@example.com', 'pass');
}

test('the token is signed with the secret from the environment and expires in a day', async () => {
    const { accessToken } = await login();
    const payload = jwt.verify(accessToken, 'test-secret');

    assert.strictEqual(payload.email, 'a@example.com');
    assert.strictEqual(payload.exp - payload.iat, 24 * 60 * 60);
});

test('a valid token is accepted and an expired one is rejected', async () => {
    const { accessToken, _id } = await login();
    const expired = jwt.sign({ _id }, 'test-secret', { expiresIn: -1 });

    assert.strictEqual(api.validateToken(accessToken)._id, _id.toString());
    assert.throws(() => api.validateToken(expired), { name: 'TokenExpiredError' });
});

test('the service does not load without a secret', () => {
    const env = { ...process.env };
    delete env.JWT_SECRET;
    const result = spawnSync(process.execPath, [servicePath], { env, encoding: 'utf8' });

    assert.notStrictEqual(result.status, 0);
    assert.match(result.stderr, /JWT_SECRET is not set/);
});
