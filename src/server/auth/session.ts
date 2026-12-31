import "server-only";
import { headers } from "next/headers";
import {
  DEFAULT_GLOBAL_ROLE,
  isValidGlobalRole,
  type AuthenticatedUser,
  type GlobalRole,
} from "@/schemas/auth";
import { getAuth } from "@/server/auth";

export class AuthenticationError extends Error {
  readonly status = 401 as const;
  readonly code = "UNAUTHENTICATED" as const;

  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  readonly status = 403 as const;
  readonly code = "FORBIDDEN" as const;

  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

function toAuthenticatedUser(raw: {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role?: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}): AuthenticatedUser {
  const role: GlobalRole = isValidGlobalRole(raw.role) ? raw.role : DEFAULT_GLOBAL_ROLE;
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    emailVerified: Boolean(raw.emailVerified),
    role,
    image: raw.image ?? null,
    createdAt: raw.createdAt instanceof Date ? raw.createdAt.toISOString() : String(raw.createdAt),
    updatedAt: raw.updatedAt instanceof Date ? raw.updatedAt.toISOString() : String(raw.updatedAt),
  };
}

export async function getCurrentSession(requestHeaders?: Headers) {
  const resolvedHeaders = requestHeaders ?? (await headers());
  return getAuth().api.getSession({
    headers: resolvedHeaders,
  });
}

export async function getCurrentUser(requestHeaders?: Headers): Promise<AuthenticatedUser | null> {
  const currentSession = await getCurrentSession(requestHeaders);
  if (!currentSession?.user) {
    return null;
  }
  return toAuthenticatedUser(currentSession.user);
}

export async function requireAuth(requestHeaders?: Headers): Promise<AuthenticatedUser> {
  const currentUser = await getCurrentUser(requestHeaders);
  if (!currentUser) {
    throw new AuthenticationError();
  }
  return currentUser;
}

export async function requireRole(
  allowedRoles: readonly GlobalRole[],
  requestHeaders?: Headers
): Promise<AuthenticatedUser> {
  const currentUser = await requireAuth(requestHeaders);
  if (!allowedRoles.includes(currentUser.role)) {
    throw new AuthorizationError();
  }
  return currentUser;
}
