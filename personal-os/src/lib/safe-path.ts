/** Only ever redirect inside this app: "//evil.com" and "/\evil.com" are other sites. */
export const safePath = (path: string | null | undefined): string => (path && /^\/(?![/\\])/.test(path) && !/[\r\n\t]/.test(path) ? path : "/");
