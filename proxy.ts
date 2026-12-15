import { type NextRequest, NextResponse } from 'next/server';
import { isKnownAppPath } from '@/src/lib/routing/appRoutes';

/**
 * Name of the session cookie set by the backend on login/register.
 * Must stay in sync with the backend session configuration.
 */
const JWT_COOKIE = 'lembar_token';
const LEGACY_SESSION_COOKIE = 'lembar_session';
const ROLES_COOKIE = 'lembar_roles';
const ACTIVE_ROLE_COOKIE = 'lembar_active_role';
const ACTIVE_WORKSPACE_COOKIE = 'lembar_active_workspace';

function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/masuk';
  loginUrl.search = '';
  const response = NextResponse.redirect(loginUrl);
  for (const name of [
    JWT_COOKIE,
    LEGACY_SESSION_COOKIE,
    ROLES_COOKIE,
    ACTIVE_ROLE_COOKIE,
    ACTIVE_WORKSPACE_COOKIE,
  ]) {
    response.cookies.set({ name, value: '', path: '/', maxAge: 0 });
  }
  return response;
}

function redirectTo(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  return NextResponse.redirect(url);
}

function isFreshJwt(jwt: string): boolean {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3 || !parts[1]) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const payload = JSON.parse(atob(padded));
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function isValidSession(session: string): boolean {
  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_API_MODE !== 'live' &&
    ['demo', 'admin', 'ops'].includes(session)
  ) {
    return true;
  }
  return isFreshJwt(session);
}

function parseRolesFromJwt(jwt: string): string[] {
  try {
    const parts = jwt.split('.');
    if (parts.length < 2) return [];
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    const payload = JSON.parse(jsonPayload);
    const rawRoles =
      payload.roles ?? payload.role ?? payload.workspace?.role ?? payload.activeWorkspace?.role;
    if (Array.isArray(rawRoles)) return rawRoles;
    if (typeof rawRoles === 'string')
      return rawRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
    if (payload.workspace?.type === 'school') return ['school_admin'];
    return [];
  } catch {
    return [];
  }
}

/**
 * Retrieve roles array from cookies, falling back to session JWT payload or session inference.
 */
function getRolesFromCookies(request: NextRequest, session: string): string[] {
  const rolesStr = request.cookies.get(ROLES_COOKIE)?.value;
  if (rolesStr) {
    return rolesStr
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);
  }

  const activeRole = request.cookies.get(ACTIVE_ROLE_COOKIE)?.value;
  if (activeRole) {
    return [activeRole];
  }

  // Fallback for JWT session payloads
  const jwtRoles = parseRolesFromJwt(session);
  if (jwtRoles.length > 0) {
    return jwtRoles;
  }

  // Fallback for compatibility/mock sessions
  if (session === 'ops') return ['superadmin'];
  if (session === 'admin') return ['school_admin'];
  return ['teacher'];
}

/**
 * Determine the user's current active role.
 */
function getActiveRole(request: NextRequest, session: string, roles: string[]): string {
  const cookieRole = request.cookies.get(ACTIVE_ROLE_COOKIE)?.value;
  if (cookieRole && (roles.includes(cookieRole) || roles.length === 0)) {
    return cookieRole;
  }
  if (roles.includes('superadmin')) return 'superadmin';
  if (roles.includes('school_admin')) return 'school_admin';
  if (roles.includes('subscriber')) return 'subscriber';
  return 'teacher';
}

function isCrossOriginWrite(request: NextRequest): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return false;
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site' || fetchSite === 'same-site') return true;
  const origin = request.headers.get('origin');
  if (!origin) return false; // Non-browser server-to-server clients.
  const allowed = new Set([request.nextUrl.origin]);
  try {
    const configured = process.env.NEXT_PUBLIC_APP_URL;
    if (configured) allowed.add(new URL(configured).origin);
  } catch {
    // Ignore malformed configuration; do not grant additional origins.
  }
  return !allowed.has(origin);
}

/**
 * Route guards & Role-based workspace redirects:
 * - /app/* represents Teacher / Personal Workspace
 * - /school/* represents School Admin Workspace
 * - /ops/* represents Platform Superadmin Workspace
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // UI route guards are only navigation hints. Authorization is enforced by
  // backend handlers. Reject cross-origin browser writes at the BFF boundary.
  if (pathname === '/v1' || pathname.startsWith('/v1/')) {
    if (isCrossOriginWrite(request)) {
      return NextResponse.json(
        { error: { code: 'ORIGIN_FORBIDDEN', message: 'Request origin is not allowed.' } },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.next();
  }

  // --- Legacy URL redirects (301-equivalent) ---
  const LEGACY_REDIRECTS: Record<string, string> = {
    '/login': '/masuk',
    '/register': '/daftar',
    '/signup': '/daftar',
    '/signin': '/masuk',
  };
  if (LEGACY_REDIRECTS[pathname]) {
    return redirectTo(request, LEGACY_REDIRECTS[pathname]!);
  }

  const session =
    request.cookies.get(JWT_COOKIE)?.value ?? request.cookies.get(LEGACY_SESSION_COOKIE)?.value;

  const isApp = pathname.startsWith('/app');
  const isSchool = pathname.startsWith('/school');
  const isOps = pathname.startsWith('/ops');
  const isAuthPage = pathname === '/masuk' || pathname === '/daftar';

  if (isAuthPage && request.nextUrl.searchParams.get('session') !== 'expired' && session && isValidSession(session)) {
    const roles = getRolesFromCookies(request, session);
    const target = roles.includes('superadmin')
      ? '/ops'
      : roles.includes('school_admin')
        ? '/school'
        : '/app';
    return redirectTo(request, target);
  }

  if (!isApp && !isSchool && !isOps) {
    return NextResponse.next();
  }

  // BUG-25: `/app/<unknown>` streams its shell before `notFound()` runs, so the
  // response is flushed as 200. Rewrite unknown paths to a path that does not
  // exist so Next answers a real 404 while the status is still settable.
  if (isApp && !isKnownAppPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/halaman-tidak-ada';
    return NextResponse.rewrite(url);
  }

  if (!session || !isValidSession(session)) {
    return redirectToLogin(request);
  }

  const roles = getRolesFromCookies(request, session);
  const activeRole = getActiveRole(request, session, roles);
  const isSuperadmin = roles.includes('superadmin');
  const isSchoolAdmin = roles.includes('school_admin');

  // --- Access guards (hard blocks) ---

  if (isOps && !isSuperadmin) {
    return redirectTo(request, isSchoolAdmin ? '/school' : '/app');
  }

  if (isSchool && !isSchoolAdmin && !isSuperadmin) {
    return redirectTo(request, '/app');
  }

  // --- Landing-page redirects (redirect user to their active role workspace) ---

  const isAppLanding = pathname === '/app' || pathname === '/app/';

  if (isApp && isAppLanding) {
    if (activeRole === 'superadmin') {
      return redirectTo(request, '/ops');
    }
    if (activeRole === 'school_admin') {
      return redirectTo(request, '/school');
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/v1/:path*',
    '/app/:path*',
    '/school/:path*',
    '/ops/:path*',
    '/masuk',
    '/daftar',
    '/login',
    '/register',
    '/signup',
    '/signin',
  ],
};
