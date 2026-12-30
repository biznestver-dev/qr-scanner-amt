const { Telegraf } = require('telegraf');
require('dotenv').config();
const { getBotConfig } = require('./bot-config');

const BOT_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbx6XQyX1upzSIrbq7zw37ZDi3F2giOy9ZbBY8VkjBkN8LiDkAXp0tXh85aKw9lDn8u2/exec";

async function main() {
    const { botToken, botSharedSecret } = getBotConfig(process.env);
    const bot = new Telegraf(botToken);

    bot.start(async (ctx) => {
        let registrationSucceeded = false;
        try {
            const response = await fetch(BOT_WEB_APP_URL, {
                method: 'POST',
                body: JSON.stringify({
                    type: 'saveUser',
                    botSecret: botSharedSecret,
                    chatId: ctx.chat.id,
                    username: ctx.from.username || '',
                    firstName: ctx.from.first_name || ''
                }),
                headers: { 'Content-Type': 'application/json' }
            });
            const result = await response.json();
            registrationSucceeded = response.ok && result.success === true;
        } catch (error) {
            console.error("Ошибка синхронизации пользователя:", error);
        }
        if (registrationSucceeded) {
            await ctx.reply(`Привет, ${ctx.from.first_name || ''}! Вы подписаны на напоминания о возврате оборудования. В этот чат будут приходить уведомления о просроченных возвратах.`);
        } else {
            await ctx.reply('Не удалось зарегистрировать этот чат для напоминаний. Обратитесь к администратору.');
        }
    });

    await bot.launch();
    console.log('🤖 Бот успешно запущен!');
}

main().catch((error) => {
    console.error('Не удалось запустить Telegram-бота:', error.message);
    process.exitCode = 1;
});