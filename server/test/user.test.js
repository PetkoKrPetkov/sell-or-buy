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

// findOne that applies the email filter to the given stored addresses
function mockUsers(...emails) {
    return mock.method(User, 'findOne', async ({ email }) => {
        const found = emails.find((stored) => email.test(stored));
        return found ? new User({ email: found, hashedPassword: await bcrypt.hash('pass', 4) }) : null;
    });
}

test('the email is matched literally, not as a regular expression', async () => {
    mockUsers('victim@example.com', 'axb@example.com');
    mock.method(User.prototype, 'save', async () => {});

    await assert.rejects(api.login('.*', 'pass'), /Incorrect email or password/);
    await assert.rejects(api.login('a.b@example.com', 'pass'), /Incorrect email or password/);
    await assert.rejects(api.login('(', 'pass'), /Incorrect email or password/);
    assert.strictEqual((await api.register('a.b@example.com', 'pass')).email, 'a.b@example.com');
});

test('an email with a plus sign can log in and cannot be registered twice', async () => {
    mockUsers('a+b@example.com');
    mock.method(User.prototype, 'save', async () => {});

    assert.strictEqual((await api.login('A+B@example.com', 'pass')).email, 'a+b@example.com');
    await assert.rejects(api.register('a+b@example.com', 'pass'), /Email is taken/);
});

test('a missing email is rejected as incorrect', async () => {
    mockUsers('a@example.com');

    await assert.rejects(api.login(undefined, 'pass'), /Incorrect email or password/);
});
