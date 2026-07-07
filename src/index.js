import 'dotenv/config';
import { Client, Collection, GatewayIntentBits, Events } from 'discord.js';

import { initDb } from './db/init.js';
import { commands } from './commands/index.js';
import { registerCommands } from './deploy-commands.js';
import { handleMessage } from './events/messageCreate.js';
import { handleInteraction } from './events/interactionCreate.js';
import { startVoiceTracker } from './services/voiceTracker.js';

function requireEnv() {
  const missing = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID', 'DATABASE_URL'].filter(
    (k) => !process.env[k],
  );
  if (missing.length) {
    console.error(`❌ Thiếu biến môi trường: ${missing.join(', ')}. Xem file .env.example.`);
    process.exit(1);
  }
}

async function main() {
  requireEnv();
  await initDb();

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent, // Privileged: cần bật ở Developer Portal
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.GuildMembers, // Privileged: để có danh sách người trong voice
    ],
  });

  // Nạp command vào Collection để dispatch
  client.commands = new Collection();
  for (const cmd of commands) {
    client.commands.set(cmd.data.name, cmd);
  }

  client.once(Events.ClientReady, async (c) => {
    console.log(`✅ Đăng nhập với tên ${c.user.tag}`);
    try {
      await registerCommands();
    } catch (err) {
      console.error('[commands] Không đăng ký được lệnh:', err.message);
    }
    startVoiceTracker(client);
  });

  client.on(Events.MessageCreate, handleMessage);
  client.on(Events.InteractionCreate, handleInteraction);

  client.on('error', (err) => console.error('[client] Lỗi:', err));
  process.on('unhandledRejection', (err) => console.error('[unhandledRejection]', err));

  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((err) => {
  console.error('❌ Không khởi động được bot:', err);
  process.exit(1);
});
