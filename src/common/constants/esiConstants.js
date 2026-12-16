// ./src/common/constants/esiConstants.js

const SDE_HOST = ['sde', 'evetech', 'net'].join('.');
const SDE_LATEST_PATH = '/tranquility/latest/';
const STATIC_HOST = ['developers', 'eveonline', 'com'].join('.');
const STATIC_ARCHIVE_PATH = '/static-data/tranquility/eve-online-static-data-';

export const SDE_ENDPOINTS = Object.freeze({
  HOST: SDE_HOST,
  LATEST_PATH: SDE_LATEST_PATH,
  LATEST_URL: `https://${SDE_HOST}${SDE_LATEST_PATH}`,
  STATIC_HOST,
  ZIP_URL_PREFIX: `https://${STATIC_HOST}${STATIC_ARCHIVE_PATH}`,
  ZIP_URL_SUFFIX: '-jsonl.zip',
});

export const SDE_HTTP = Object.freeze({
  ACCEPT_HEADER: 'application/json',
  USER_AGENT: 'eveboost-sde-checker/1.0',
  STATUS_NOT_MODIFIED: 304,
});

export const SDE_STORAGE = Object.freeze({
  DIR_PREFIX: 'eve-online-static-data-',
  DIR_SUFFIX: '-jsonl',
  TEMP_ZIP_NAME: 'eve-online-static-data-temp.zip',
  RETRY_DELAY_MS: 3000,
  DOWNLOAD_TIMEOUT_MULTIPLIER: 6,
});

//https://developers.eveonline.com/static-data/tranquility/eve-online-static-data-3772124-jsonl.zip
