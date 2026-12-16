const mineflayer = require('mineflayer');

function createBot() {
    const bot = mineflayer.createBot({
        host: 'bedrock.ceu.gg',
        port: 22009,
        username: 'BotSimon',
        version: false
    });

    // ─── FIX: tick_end para Paper 26.3+ ───
    const origWrite = bot._client.write.bind(bot._client);
    bot._client.write = (name, packet) => {
        const result = origWrite(name, packet);
        if (['position', 'position_look', 'look', 'flying'].includes(name)) {
            try { origWrite('tick_end', {}) } catch {}
        }
        return result;
    };
    // ──────────────────────────────────────────

    bot.on('spawn', () => {
        console.log(`[NPC] Bot spawnou.`);
    });

    bot.on('login', () => {
        console.log(`[NPC] Conectado.`);
    });

    setInterval(async () => {
        if (!bot || !bot.entity) return;
        try {
            const chestBlock = bot.findBlock({
                matching: bot.registry.blocksByName.chest.id,
                maxDistance: 5
            });
            if (chestBlock) {
                const chest = await bot.openChest(chestBlock);
                await new Promise(r => setTimeout(r, 2000));
                chest.close();
            }
            await new Promise(r => setTimeout(r, 1000));
            bot.setControlState('jump', true);
            setTimeout(() => bot.setControlState('jump', false), 500);
        } catch (err) {
            console.log(`[NPC] Error: ${err.message}`);
        }
    }, 45000);

    bot.on('end', (reason) => {
        console.log(`[NPC] Desconectado: ${reason}. Reconectando em 10s...`);
        setTimeout(createBot, 10000);
    });

    bot.on('error', (err) => console.log(`[NPC] Error: ${err}`));
}

createBot();   
