function getBotConfig(env = process.env) {
    const botToken = String(env.BOT_TOKEN || '').trim();
    const botSharedSecret = String(env.BOT_SHARED_SECRET || '').trim();
    const missing = [];

    if (!botToken) missing.push('BOT_TOKEN');
    if (!botSharedSecret) missing.push('BOT_SHARED_SECRET');
    if (missing.length) {
        throw new Error(`Не заданы обязательные переменные окружения: ${missing.join(', ')}`);
    }
    if (!/^\d+:[A-Za-z0-9_-]+$/.test(botToken)) {
        throw new Error('BOT_TOKEN имеет неверный формат');
    }

    return { botToken, botSharedSecret };
}

module.exports = { getBotConfig };
