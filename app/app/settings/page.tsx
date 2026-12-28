
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import DisconnectGoogleButton from "@/components/layout/DisconnectGoogleButton";
import LogoutButton from "@/components/auth/LogoutButton";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";

export const dynamic = "force-dynamic";

async function saveFullName(formData: FormData) {
  "use server";

  const fullName = String(formData.get("full_name") ?? "").trim();

  if (fullName.length < 2 || fullName.length > 100) {
    redirect("/app/settings?profile_error=invalid_name");
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Check whether the user has already saved a name.
  const { data: existingProfile, error: lookupError } =
    await supabaseAdmin
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();

  if (lookupError) {
    console.error("Profile lookup failed:", lookupError);
    redirect("/app/settings?profile_error=save_failed");
  }

  if (existingProfile?.full_name?.trim()) {
    redirect("/app/settings?profile_error=name_already_set");
  }

  // Use the verified user's ID; never accept a user ID from the form.
  const { error: saveError } = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        full_name: fullName,
      },
      { onConflict: "id" }
    );

  if (saveError) {
    console.error("Saving profile name failed:", {
      message: saveError.message,
      code: saveError.code,
      details: saveError.details,
      hint: saveError.hint,
    });

    redirect("/app/settings?profile_error=save_failed");
  }

  redirect("/app/settings?profile_saved=1");
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    profile_saved?: string;
    profile_error?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, currency")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Settings profile error:", profileError);
    throw new Error("Unable to load account settings.");
  }

  const { data: googleConnection, error: googleError } =
    await supabaseAdmin
      .from("google_connections")
      .select("is_connected, spreadsheet_id, google_email")
      .eq("user_id", user.id)
      .maybeSingle();

  if (googleError) {
    console.error("Settings Google connection lookup failed:", googleError);
  }

  const googleConnected =
    googleConnection?.is_connected === true &&
    Boolean(googleConnection?.spreadsheet_id);

  const fullName = profile?.full_name?.trim() || "";

  const accountCreated = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="nocfi-page nocfi-settings-page">
      <PageHeader
        title="Settings"
        description="Manage your NOCFI account, backups and preferences."
      />

      {params.profile_saved === "1" && (
        <p className="nocfi-settings-message success">
          Your full name has been saved.
        </p>
      )}

      {params.profile_error && (
        <p className="nocfi-settings-message error">
          {params.profile_error === "invalid_name"
            ? "Enter a name between 2 and 100 characters."
            : params.profile_error === "name_already_set"
              ? "Your full name has already been saved and cannot be changed here."
              : "We could not save your name. Please try again."}
        </p>
      )}

      {/* Google integration */}
      <Card title="Cloud backup">
        <div className="nocfi-settings-integration">
          <div className="nocfi-settings-integration-icon google-icon">
            <Image
              src="/icons/gs.png"
              alt="Google Sheets"
              width={60}
              height={50}
              priority
              style={{ width: "60px", height: "auto" }}
            />
          </div>

          <div className="nocfi-settings-integration-info">
            <strong>Google Sheets</strong>
            <span>
              {googleConnected
                ? `Connected as ${
                    googleConnection?.google_email || "your Google account"
                  }.`
                : "Connect Google to back up and sync your finance records."}
            </span>
            <small>
              {googleConnected
                ? "Your personal backup spreadsheet is linked."
                : "Your records remain available on this device while offline."}
            </small>
          </div>

          <span
            className={`nocfi-badge ${
              googleConnected ? "success" : "warning"
            }`}
          >
            {googleConnected ? "Connected" : "Not connected"}
          </span>
        </div>

        <div className="nocfi-settings-actions">
          {googleConnected ? (
            <DisconnectGoogleButton />
          ) : (
            <a href="/api/google/connect" className="nocfi-button primary md">
              Connect Google
            </a>
          )}

          <Link href="/app/sync" className="nocfi-button outline md">
            Sync settings
          </Link>
        </div>

        <p className="nocfi-settings-note">
          Google Sheets is used for cloud backup. NOCFI does not store your
          financial records in Supabase or hold your money.
        </p>
      </Card>

      {/* Tracking accounts */}
      <Card title="Tracking accounts">
        <div className="nocfi-settings-feature">
          <div>
            <strong>Manage your money sources</strong>
            <p>
              Track existing bank accounts, mobile money accounts and cash
              balances in one place.
            </p>
          </div>

          <Link href="/app/accounts" className="nocfi-settings-link">
            Manage accounts
          </Link>
        </div>

        <div className="nocfi-settings-account-examples">
          <span>Examples</span>
          <div>
            <span>GTBank</span>
            <span>OPay</span>
            <span>Cash</span>
            <span>Other banks</span>
          </div>
        </div>

        <Link
          href="/app/accounts"
          className="nocfi-button primary md nocfi-settings-full-button"
        >
          + Add tracking account
        </Link>
      </Card>

      {/* Profile */}
      <Card title="Profile">
        <div className="nocfi-settings-list">
          <div>
            <span className="nocfi-muted">Full name</span>
            {fullName ? (
              <strong>{fullName}</strong>
            ) : (
              <form action={saveFullName} className="nocfi-settings-name-form">
                <label htmlFor="full_name">
                  Enter your full name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
                <button type="submit" className="nocfi-button primary md">
                  Save full name
                </button>
                <small>
                  You can enter your name once. It cannot be changed from
                  Settings after it has been saved.
                </small>
              </form>
            )}
          </div>

          <div>
            <span className="nocfi-muted">Email address</span>
            <strong>{user.email || "Not available"}</strong>
          </div>

          <div>
            <span className="nocfi-muted">Account created</span>
            <strong>{accountCreated}</strong>
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card title="Preferences">
        <div className="nocfi-settings-list">
          <div>
            <span className="nocfi-muted">Default currency</span>
            <strong>{profile?.currency || "NGN"}</strong>
          </div>
        </div>
      </Card>

      {/* Other app management */}
      <Card title="Manage your finances">
        <div className="nocfi-settings-menu">
          <Link href="/app/categories" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">◈</span>
            <span>
              <strong>Categories</strong>
              <small>Manage income and expense categories</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>

          <Link href="/app/sync" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">↻</span>
            <span>
              <strong>Sync and backup</strong>
              <small>Review your synchronization status</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>

          <Link href="/app/subscription" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">◇</span>
            <span>
              <strong>Subscription</strong>
              <small>Manage your NOCFI plan and payments</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>
        </div>
      </Card>

      {/* Security */}
      <Card title="Security">
        <div className="nocfi-settings-security">
          <div>
            <strong>Account authentication</strong>
            <p>
              Your online account is protected by NOCFIbase Authentication.
            </p>
          </div>

          <div>
            <strong>Sign out</strong>
            <p>End your current online session on this device.</p>
            <LogoutButton />
          </div>
        </div>
      </Card>

      <p className="nocfi-settings-footer">
        NOCFI · Track it. Understand it.
      </p>
    </div>
  );
}
