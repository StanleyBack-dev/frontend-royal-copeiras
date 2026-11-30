/** "v1.51.0", with the commit when it is a deploy. */
export const appVersionLabel = __APP_COMMIT__
  ? `v${__APP_VERSION__} (${__APP_COMMIT__.slice(0, 7)})`
  : `v${__APP_VERSION__}`;
