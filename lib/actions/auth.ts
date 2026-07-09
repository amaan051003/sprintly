"use server";

import { revalidatePath } from "next/cache";
import { type Session, type User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  updatePasswordSchema,
  type LoginInput,
  type RegisterInput,
  type ForgotPasswordInput,
  type UpdatePasswordInput,
} from "@/lib/validation/auth";

export type AuthActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

function getValidationErrorMessage(
  validationError: { issues: { message: string }[] },
  fallback: string
): string {
  return validationError.issues[0]?.message ?? fallback;
}

/**
 * Log in a user using email and password
 */
export async function loginWithEmailAndPassword(
  input: LoginInput
): Promise<AuthActionResult<{ user: User }>> {
  const validation = loginSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: getValidationErrorMessage(validation.error, "Invalid inputs"),
    };
  }

  const { email, password } = validation.data;
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true, data: { user: data.user } };
}

/**
 * Register a new user using email and password
 */
export async function signUpWithEmailAndPassword(
  input: RegisterInput
): Promise<AuthActionResult<{ user: User | null; session: Session | null }>> {
  const validation = registerSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: getValidationErrorMessage(validation.error, "Invalid inputs"),
    };
  }

  const { email, password, name } = validation.data;
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name || "",
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return {
    success: true,
    data: { user: data.user, session: data.session },
  };
}

/**
 * Log out the currently authenticated user
 */
export async function signOut(): Promise<AuthActionResult<void>> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true, data: undefined };
}

/**
 * Request a password reset link sent via email
 */
export async function requestPasswordReset(
  input: ForgotPasswordInput,
  redirectTo: string
): Promise<AuthActionResult<void>> {
  const validation = forgotPasswordSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: getValidationErrorMessage(validation.error, "Invalid email"),
    };
  }

  const { email } = validation.data;
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: undefined };
}

/**
 * Update the user's password (used in password reset confirmation)
 */
export async function updatePassword(
  input: UpdatePasswordInput
): Promise<AuthActionResult<void>> {
  const validation = updatePasswordSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: getValidationErrorMessage(validation.error, "Invalid password"),
    };
  }

  const { password } = validation.data;
  const supabase = createClient();

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: undefined };
}

/**
 * Trigger an OAuth provider sign in redirection flow
 */
export async function signInWithOAuth(
  provider: "google" | "github",
  redirectTo: string
): Promise<AuthActionResult<{ url: string }>> {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  if (!data?.url) {
    return { success: false, error: "OAuth redirect URL could not be generated" };
  }

  return { success: true, data: { url: data.url } };
}
