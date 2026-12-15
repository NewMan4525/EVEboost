// ./scripts/git-push.js
import { execSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const rl = createInterface({ input, output });

try {
    const answer = await rl.question('Commit message: ');
    const message = answer.trim() || 'update';
    const safeMessage = message.replaceAll('"', '\\"');

    execSync('git add .', { stdio: 'inherit' });
    execSync(`git commit -m "${safeMessage}"`, { stdio: 'inherit' });
    execSync('git push', { stdio: 'inherit' });
} catch {
    console.error('\n[git-push] Выполнение прервано из-за ошибки.');
    process.exitCode = 1;
} finally {
    rl.close();
}
