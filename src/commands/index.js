import * as balance from './balance.js';
import * as daily from './daily.js';
import * as coinflip from './coinflip.js';
import * as top from './top.js';

// Tất cả slash command của bot. Dùng chung cho dispatch (index.js) và đăng ký (deploy-commands.js).
export const commands = [balance, daily, coinflip, top];

export default commands;
