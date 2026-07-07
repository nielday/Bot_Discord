import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { commands } from './commands/index.js';

// Đăng ký slash command ở phạm vi GUILD (cập nhật tức thì, hợp bot 1 server).
export async function registerCommands() {
  const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
  if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
    throw new Error('Thiếu DISCORD_TOKEN / CLIENT_ID / GUILD_ID trong biến môi trường.');
  }

  const body = commands.map((c) => c.data.toJSON());
  const rest = new REST().setToken(DISCORD_TOKEN);

  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body });
  console.log(`[commands] Đã đăng ký ${body.length} lệnh cho guild ${GUILD_ID}.`);
}

// Cho phép chạy trực tiếp: `npm run register`
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('deploy-commands.js')) {
  registerCommands()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
