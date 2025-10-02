"use server";

import { signInSchema, signUpSchema } from "@/lib/validation";
import { registerUser, signIn, signOut } from "@/lib/auth";

type AuthActionResult = {
  success: boolean;
  error?: string;
  redirectPath?: string;
};

export async function signInAction({
  email,
  password,
  locale,
  redirectTo,
}: {
  email: string;
  password: string;
  locale: string;
  redirectTo?: string | null;
}): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid credentials",
    };
  }

  const user = await signIn(parsed.data);
  if (!user) {
    return {
      success: false,
      error: "Incorrect email or password",
    };
  }

  return {
    success: true,
    redirectPath: redirectTo ?? `/${locale}/snippets`,
  };
}

export async function signUpAction({
  email,
  password,
  name,
  username,
  locale,
}: {
  email: string;
  password: string;
  name: string;
  username: string;
  locale: string;
}): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse({ email, password, name, username });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Could not create account",
    };
  }

  try {
    await registerUser(parsed.data);
    return {
      success: true,
      redirectPath: `/${locale}/snippets`,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create account";
    return {
      success: false,
      error: message,
    };
  }
}

export async function signOutAction(): Promise<AuthActionResult> {
  await signOut();
  return { success: true };
}
