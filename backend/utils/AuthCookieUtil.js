const AUTH_COOKIE_NAME = 'nirdc_auth_token';
const AUTH_COOKIE_MAX_AGE_MS = 60 * 60 * 1000; // 1 hour (matches JWT expiresIn: 3600)

/**
 * Parses a raw Cookie header string into a key-value map without external dependencies.
 */
const parseCookies = (cookieHeader) => {
    const cookies = {};
    if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

    const pairs = cookieHeader.split(';');
    for (const pair of pairs) {
        const eqIdx = pair.indexOf('=');
        if (eqIdx === -1) continue;
        const key = pair.slice(0, eqIdx).trim();
        const rawVal = pair.slice(eqIdx + 1).trim();
        if (!key) continue;
        try {
            cookies[key] = decodeURIComponent(rawVal);
        } catch {
            cookies[key] = rawVal;
        }
    }
    return cookies;
};

/**
 * Extracts the JWT token from the HttpOnly authentication cookie.
 */
const getAuthTokenFromCookies = (req) => {
    const cookies = parseCookies(req?.headers?.cookie);
    const token = cookies[AUTH_COOKIE_NAME];
    return typeof token === 'string' && token.trim() ? token.trim() : null;
};

/**
 * Extracts a simple registrable root domain (last 2 labels, or last 3 for .gov.lk / .co.uk / .ac.lk)
 * to determine whether the request Origin is cross-site relative to the API Host.
 */
const getRegistrableDomain = (hostname) => {
    if (!hostname) return '';
    const lower = hostname.toLowerCase().replace(/:\d+$/, '');
    if (lower === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(lower)) return lower;
    const parts = lower.split('.');
    if (parts.length <= 2) return lower;
    const lastTwo = parts.slice(-2).join('.');
    if (['gov.lk', 'ac.lk', 'org.lk', 'com.lk', 'co.uk', 'vercel.app'].includes(lastTwo) && parts.length >= 3) {
        return parts.slice(-3).join('.');
    }
    return lastTwo;
};

const isCrossSiteRequest = (req) => {
    const originHeader = req?.headers?.origin;
    const rawHost = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
    const hostHeader = typeof rawHost === 'string' ? rawHost.split(',')[0].trim() : '';
    if (!originHeader || !hostHeader) return false;
    try {
        const originHost = new URL(originHeader).hostname;
        return getRegistrableDomain(originHost) !== getRegistrableDomain(hostHeader);
    } catch {
        return false;
    }
};

/**
 * Builds consistent HttpOnly, Secure, SameSite cookie flags for setting and clearing the auth cookie.
 */
const getAuthCookieBaseOptions = (req) => {
    const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
    const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '')
        .split(',')[0]
        .trim()
        .toLowerCase();
    const originIsHttps =
        typeof req?.headers?.origin === 'string' && req.headers.origin.startsWith('https://');
    const secure = isProduction || Boolean(req?.secure) || forwardedProto === 'https' || originIsHttps;

    let sameSite = (process.env.COOKIE_SAMESITE || '').trim().toLowerCase();
    if (!['strict', 'lax', 'none'].includes(sameSite)) {
        sameSite = secure && isCrossSiteRequest(req) ? 'none' : 'lax';
    }
    // Browsers reject SameSite=None without Secure
    if (sameSite === 'none' && !secure) {
        sameSite = 'lax';
    }

    return {
        httpOnly: true,
        secure,
        sameSite,
        path: '/',
    };
};

const setAuthCookie = (req, res, token) => {
    res.cookie(AUTH_COOKIE_NAME, token, {
        ...getAuthCookieBaseOptions(req),
        maxAge: AUTH_COOKIE_MAX_AGE_MS,
    });
};

const clearAuthCookie = (req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieBaseOptions(req));
};

module.exports = {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_MAX_AGE_MS,
    parseCookies,
    getAuthTokenFromCookies,
    getAuthCookieBaseOptions,
    setAuthCookie,
    clearAuthCookie,
};
