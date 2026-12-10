/**
 * Decides whether a web address the user typed may be fetched by the server.
 * Only public http(s) sites with a normal domain name are allowed.
 */
export function parsePublicUrl(raw: string): URL | null {
  let candidate = raw.trim();
  if (!candidate) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = `https://${candidate}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;

  const host = url.hostname.toLowerCase();
  if (!host.includes(".")) return null; // localhost, bare machine names
  if (host.includes(":") || host.startsWith("[")) return null; // IPv6 literals
  if (/^[\d.]+$/.test(host)) return null; // IPv4 literals
  if (/^0x/i.test(host)) return null;
  if (/\.(local|localhost|internal|lan|home|corp|test|invalid)$/.test(host)) return null;

  return url;
}
