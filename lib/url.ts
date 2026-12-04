export function withSearchSelections(updates: Record<string, string[]>, pathname?: string) {
  const url = new URL(window.location.href);
  if (pathname !== undefined) url.pathname = pathname;
  for (const [name, values] of Object.entries(updates)) {
    url.searchParams.delete(name);
    if (values.length) url.searchParams.set(name, values.join(','));
  }
  return url.pathname + url.search + url.hash;
}

/**
 * Resolves the canonical application base URL reliably across both client and server,
 * handling local development, Vercel deployments, custom domains, and reverse proxies.
 */
export function getAppUrl(request?: Request): string {
  // 1. In browser environment: always use the active window origin
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/$/, '');
  }

  // 2. From Server Request headers (NextRequest / Request)
  if (request) {
    const forwardedHost = request.headers.get('x-forwarded-host');
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
    if (forwardedHost) {
      return `${forwardedProto}://${forwardedHost}`.replace(/\/$/, '');
    }

    const host = request.headers.get('host');
    if (host && !host.includes('localhost:3000')) {
      const proto = host.includes('localhost') ? 'http' : 'https';
      return `${proto}://${host}`.replace(/\/$/, '');
    }

    try {
      const url = new URL(request.url);
      if (url.origin && !url.origin.includes('localhost:3000')) {
        return url.origin.replace(/\/$/, '');
      }
    } catch {
      // fallback
    }
  }

  // 3. From environment variables (production url > site url > app url > vercel url)
  const envUrl =
    process.env.NEXT_PRODUCTION_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : null) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);

  if (envUrl) {
    let cleanUrl = envUrl.trim().replace(/\/$/, '');
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }
    return cleanUrl;
  }

  // 4. Default fallback for local development
  return 'http://localhost:3000';
}

/**
 * Returns the full auth callback redirect URL
 */
export function getAuthCallbackUrl(nextPath = '/c', request?: Request): string {
  const base = getAppUrl(request);
  const cleanNext = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
  return `${base}/auth/callback?next=${encodeURIComponent(cleanNext)}`;
}

/**
 * Returns the canonical production base URL strictly from NEXT_PRODUCTION_APP_URL.
 */
export function getProductionAppUrl(): string {
  const envUrl =
    process.env.NEXT_PRODUCTION_APP_URL ||
    (process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes('localhost')
      ? process.env.NEXT_PUBLIC_APP_URL
      : '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  if (!envUrl) return '';

  let clean = envUrl.trim().replace(/\/$/, '');
  if (clean && !clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = `https://${clean}`;
  }
  return clean;
}

/**
 * Returns the production host domain without protocol strictly from NEXT_PRODUCTION_APP_URL.
 */
export function getProductionDomain(): string {
  const url = getProductionAppUrl();
  if (!url) return '';
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
}

/**
 * Resolves safe Stripe Checkout and Billing Portal return URLs targeting `#settings/plans`
 * on the active page path (defaulting to `/c`).
 */
export function resolveStripeReturnUrls(request: Request, returnPath?: unknown) {
  const base = getAppUrl(request);
  let safePath = '/c';

  if (typeof returnPath === 'string') {
    const trimmed = returnPath.trim().split('#')[0];
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      safePath = trimmed || '/c';
    }
  }

  const baseUrl = new URL(safePath, base);
  baseUrl.searchParams.delete('success');
  baseUrl.searchParams.delete('canceled');
  baseUrl.searchParams.delete('session_id');
  baseUrl.hash = '#settings/plans';

  const portalUrl = baseUrl.toString();

  const cancelObj = new URL(baseUrl.toString());
  cancelObj.searchParams.set('canceled', 'true');
  cancelObj.hash = '#settings/plans';
  const cancelUrl = cancelObj.toString();

  const successObj = new URL(baseUrl.toString());
  successObj.searchParams.set('success', 'true');
  successObj.hash = '';
  // Keep `{CHECKOUT_SESSION_ID}` unencoded so Stripe substitutes the session ID.
  const successUrl = `${successObj.toString()}&session_id={CHECKOUT_SESSION_ID}#settings/plans`;

  return { portalUrl, successUrl, cancelUrl };
}
