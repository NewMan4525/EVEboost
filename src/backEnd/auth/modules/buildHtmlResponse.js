// ./src/backEnd/auth/modules/buildHtmlResponse.js

/**
 * Формирует простую HTML-страницу ответа для браузера пользователя.
 * @param {string} title Заголовок сообщения.
 * @param {string} message Подробный текст.
 * @returns {string} HTML-документ.
 */
export function buildHtmlResponse(title, message) {
    return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family:sans-serif;background:#121417;color:#e4e6eb;text-align:center;padding-top:15vh;">
<h2>${title}</h2><p>${message}</p></body></html>`;
}
