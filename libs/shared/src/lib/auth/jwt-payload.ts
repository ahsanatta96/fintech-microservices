/** Claims inside the access token. `sub` is the user id. */
export interface JwtPayload {
  sub: string;
  email: string;
}

/** What JwtAuthGuard attaches to `request.user`. */
export interface AuthUser {
  id: string;
  email: string;
}
