import { IronSessionOptions } from "iron-session";

export type SessionUser = { id: string; email: string };

export type SessionData = {
  user?: SessionUser;
};

export const sessionOptions: IronSessionOptions = {
  cookieName: "charoenporn_session",
  password:
    process.env.SESSION_PASSWORD ??
    "change-this-to-a-long-random-string-at-least-32-chars",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    httpOnly: true
  }
};

