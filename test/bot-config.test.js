const assert = require('node:assert/strict');
const test = require('node:test');
const { getBotConfig } = require('../bot-config');

test('loads trimmed Telegram bot credentials', () => {
    assert.deepEqual(getBotConfig({
        BOT_TOKEN: ' 123456:abc_DEF-123 ',
        BOT_SHARED_SECRET: ' shared-secret '
    }), {
        botToken: '123456:abc_DEF-123',
        botSharedSecret: 'shared-secret'
    });
});

test('reports every missing required credential without exposing values', () => {
    assert.throws(
        () => getBotConfig({ BOT_TOKEN: '', BOT_SHARED_SECRET: '' }),
        /BOT_TOKEN, BOT_SHARED_SECRET/
    );
});

test('rejects a malformed Telegram token', () => {
    assert.throws(
        () => getBotConfig({ BOT_TOKEN: 'not-a-token', BOT_SHARED_SECRET: 'secret' }),
        /BOT_TOKEN имеет неверный формат/
    );
});
