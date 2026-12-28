import type { ConfirmOptions } from './confirm';

/** Web version of confirm.ts: Alert.alert does nothing in a browser, so use the browser's own dialog. */
export async function confirm({ title, message }: ConfirmOptions): Promise<boolean> {
  return window.confirm(message ? `${title}\n\n${message}` : title);
}
