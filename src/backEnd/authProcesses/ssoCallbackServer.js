// ./src/backEnd/authProcesses/ssoCallbackServer.js

import { createServer } from 'node:http';
import { EVE_SSO } from '../../common/constants.js';

/**
 * Формирует простую HTML-страницу ответа для браузера пользователя.
 * @param {string} title Заголовок сообщения.
 * @param {string} message Подробный текст.
 * @returns {string} HTML-документ.
 */
function buildHtmlResponse(title, message) {
    return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family:sans-serif;background:#121417;color:#e4e6eb;text-align:center;padding-top:15vh;">
<h2>${title}</h2><p>${message}</p></body></html>`;
}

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
                '[ssoCallbackServer]',
                'Превышено время ожидания ответа от EVE SSO',
            );
            finish(server, timer, null);
        }, EVE_SSO.AUTH_TIMEOUT_MS);

        server.on('error', (err) => {
            console.error('[ssoCallbackServer]', err.message);
            finish(server, timer, null);
        });

        server.listen(EVE_SSO.CALLBACK_PORT, '127.0.0.1');
    });
}
