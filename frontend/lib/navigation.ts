/** Only allow same-site relative redirects (blocks open redirects like //evil.com). */
export function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}
