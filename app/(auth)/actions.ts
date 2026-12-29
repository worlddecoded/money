"use server";

import { createClient } from "@/lib/supabase/server";
import { authErrorMessage, emailError, newPasswordError } from "@/lib/errors";
import { redirect } from "next/navigation";

export type SignupState = {
  errors?: Partial<Record<"name" | "email" | "password" | "confirmPassword" | "acceptTerms", string>>;
  message?: string;
  /** Set when the new account is already signed in. */
  account?: { id: string; email: string };
};

export async function signupAction(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const errors: NonNullable<SignupState["errors"]> = {};
  if (!name) errors.name = "Please enter your full name.";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer.";
  if (emailError(email) || email.length > 254) errors.email = emailError(email) || "Please enter a valid email address.";
  if (newPasswordError(password)) errors.password = newPasswordError(password);
  if (!confirmPassword) errors.confirmPassword = "Please enter your password again.";
  else if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
  if (formData.get("acceptTerms") !== "yes") errors.acceptTerms = "Accept the Terms of Service to continue.";
  if (Object.keys(errors).length) return { errors };

  let account: SignupState["account"];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) {
      console.error("Signup failed:", error.message);
      return { message: authErrorMessage(error, "We couldn’t create your account. Please try again.") };
    }
    if (data.session && data.user) account = { id: data.user.id, email };
  } catch (error) {
    console.error("Signup failed:", error);
    return { message: "We couldn’t create your account. Please try again." };
  }

  // The browser saves offline sign-in details before moving on to /setup.
  if (account) return { account };

  // redirect() throws, so it stays outside the try block.
  redirect("/login?message=Check%20your%20email%20to%20confirm%20your%20account");
}
