/** Id of the panel of a tab, for `aria-controls` / `aria-labelledby`. */
export function tabPanelId(baseId: string, key: string) {
  return `${baseId}-panel-${key}`;
}

export function tabId(baseId: string, key: string) {
  return `${baseId}-tab-${key}`;
}
