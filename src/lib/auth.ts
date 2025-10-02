import { cookies } from "next/headers";
import type { Route } from "next";
import { redirect } from "next/navigation";

import {
  authenticateUser,
  createSession,
  createUser,
  deleteSession,
  getUserFromSession,
} from "@/data/db";
import type { PublicUserProfile } from "@/data/types";

const SESSION_COOKIE = "snippet_session";
const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

export async function getCurrentUser(): Promise<PublicUserProfile | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) {
    return null;
  }

  return getUserFromSession(sessionId);
}

export async function requireUser({
  locale,
  redirectTo,
}: {
  locale: string;
  redirectTo: string;
}): Promise<PublicUserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    const target = new URL(`/${locale}/auth/sign-in`, process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
    target.searchParams.set("from", redirectTo);
    redirect((target.pathname + target.search) as Route);
  }

  return user;
}

export async function signIn({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const user = await authenticateUser(email, password);
  if (!user) {
    return null;
  }

  const session = await createSession(user.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK_IN_SECONDS,
  });

  return user;
}

export async function signOut() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (sessionId) {
    await deleteSession(sessionId);
    cookieStore.delete(SESSION_COOKIE);
  }
}

export async function registerUser({
  email,
  password,
  name,
  username,
}: {
  email: string;
  password: string;
  name: string;
  username: string;
}) {
  const user = await createUser({ email, password, name, username });
  const session = await createSession(user.id);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK_IN_SECONDS,
  });

  return user;
}
