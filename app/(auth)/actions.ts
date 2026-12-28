"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signupAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(
    formData.get("confirmPassword") ?? ""
  );

  if (!name || !email || !password || !confirmPassword) {
    redirect("/signup?error=Complete%20all%20fields");
  }

  if (name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/signup?error=Enter%20a%20valid%20name%20and%20email");
  }

  if (formData.get("acceptTerms") !== "yes") {
    redirect("/signup?error=Accept%20the%20Terms%20of%20Service");
  }

  if (password.length > 72) {
    redirect("/signup?error=Password%20must%20be%2072%20characters%20or%20fewer");
  }

  if (password.length < 8) {
    redirect("/signup?error=Password%20must%20be%20at%20least%208%20characters");
  }

  if (password !== confirmPassword) {
    redirect("/signup?error=Passwords%20do%20not%20match");
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  });

  if (error) {
    redirect("/signup?error=Could%20not%20create%20your%20account");
  }

  if (data.session) {
    redirect("/app");
  }

  redirect(
    "/login?message=Check%20your%20email%20to%20confirm%20your%20account"
  );
}