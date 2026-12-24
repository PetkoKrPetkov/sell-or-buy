const { test, before, after, beforeEach, mock } = require('node:test');
const assert = require('node:assert');
const express = require('express');

const Item = require('../src/models/Item');
const furnitureController = require('../src/controllers/furniture');

const OWNER = '64b000000000000000000001';
const OTHER = '64b000000000000000000002';
const ITEM = '64b0000000000000000000aa';

let server;
let url;
let user;
let findById;
let save;
let remove;

before(async () => {
    mock.method(console, 'error', () => {});

    const app = express();
    app.use(express.json());
    app.use((req, res, next) => {
        req.user = user;
        next();
    });
    app.use('/data/catalog', furnitureController);

    await new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve);
    });
    url = `http://127.0.0.1:${server.address().port}/data/catalog`;
});

after(() => {
    server.closeAllConnections();
    server.close();
    mock.restoreAll();
});

// replace the database calls, no MongoDB is needed
beforeEach(() => {
    user = undefined;
    findById = mock.method(Item, 'findById', async () => new Item({ _id: ITEM, _ownerId: OWNER, price: 5 }));
    save = mock.method(Item.prototype, 'save', async () => {});
    remove = mock.method(Item, 'findByIdAndDelete', async () => ({ _id: ITEM }));
});

function send(method, path = '') {
    return fetch(url + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ make: 'Test', price: 10 })
    });
}

for (const [method, path] of [['POST', ''], ['PUT', '/' + ITEM], ['DELETE', '/' + ITEM]]) {
    test(`${method} without a user returns 401 and changes nothing`, async () => {
        const res = await send(method, path);

        assert.strictEqual(res.status, 401);
        assert.strictEqual(save.mock.callCount(), 0);
        assert.strictEqual(remove.mock.callCount(), 0);
    });
}

for (const method of ['PUT', 'DELETE']) {
    test(`${method} by another user returns 403 and changes nothing`, async () => {
        user = { _id: OTHER };
        const res = await send(method, '/' + ITEM);

        assert.strictEqual(res.status, 403);
        assert.strictEqual(save.mock.callCount(), 0);
        assert.strictEqual(remove.mock.callCount(), 0);
    });

    test(`${method} by the owner succeeds`, async () => {
        user = { _id: OWNER };
        const res = await send(method, '/' + ITEM);

        assert.strictEqual(res.status, 200);
        assert.strictEqual((method == 'PUT' ? save : remove).mock.callCount(), 1);
    });
}

test('POST by a logged in user stores that user as owner', async () => {
    user = { _id: OWNER };
    const res = await send('POST');

    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json())._ownerId, OWNER);
});

test('a database error in the owner check returns 400', async () => {
    user = { _id: OWNER };
    findById.mock.mockImplementation(async () => {
        throw new Error('Database error');
    });
    const res = await send('DELETE', '/' + ITEM);

    assert.strictEqual(res.status, 400);
    assert.strictEqual(remove.mock.callCount(), 0);
});
