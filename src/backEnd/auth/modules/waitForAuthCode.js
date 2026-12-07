// ./src/backEnd/auth/modules/waitForAuthCode.js
import { createServer } from 'node:http';
import { EVE_SSO } from '@/common/constants/sso.js';
import { buildHtmlResponse } from './buildHtmlResponse.js';

/**
 * Запускает локальный HTTP-сервер и ожидает код авторизации от EVE SSO.
 * @param {string} expectedState Ожидаемый параметр state для защиты от CSRF.
 * @returns {Promise<string | null>} Код авторизации (code) или null при ошибке/таймауте.
 */
export function waitForAuthCode(expectedState) {
    return new Promise((resolve) => {
        let isSettled = false;

        const finish = (server, timer, result) => {
            if (isSettled) return;
            isSettled = true;
            clearTimeout(timer);
            server.close(() => resolve(result));
        };

        const server = createServer((req, res) => {
            const reqUrl = new URL(
                req.url ?? '/',
                `http://127.0.0.1:${EVE_SSO.CALLBACK_PORT}`,
            );
            if (reqUrl.pathname !== EVE_SSO.CALLBACK_PATH) {
                res.writeHead(404).end();
                return;
            }

            const code = reqUrl.searchParams.get('code');
            const state = reqUrl.searchParams.get('state');
            const isValid = Boolean(code) && state === expectedState;

            res.writeHead(isValid ? 200 : 400, {
                'Content-Type': 'text/html; charset=utf-8',
            });
            res.end(
                isValid
                    ? buildHtmlResponse(
                          'Авторизация успешна',
                          'Можете закрыть эту вкладку и вернуться в eveboost.',
                      )
                    : buildHtmlResponse(
                          'Ошибка авторизации',
                          'Неверный параметр безопасности или код отклонён.',
                      ),
            );

            finish(server, timer, isValid ? code : null);
        });

        const timer = setTimeout(() => {
            console.error(
                '[waitForAuthCode]',
                'Превышено время ожидания ответа от EVE SSO',
            );
            finish(server, timer, null);
        }, EVE_SSO.AUTH_TIMEOUT_MS);

        server.on('error', (err) => {
            console.error('[waitForAuthCode]', err.message);
            finish(server, timer, null);
        });

        server.listen(EVE_SSO.CALLBACK_PORT, '127.0.0.1');
    });
}
