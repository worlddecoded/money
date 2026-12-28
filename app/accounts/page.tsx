import { redirect } from "next/navigation";
import { Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import AccountCreator from "@/components/accounts/AccountCreator";

export const dynamic = "force-dynamic";

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function AccountsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: accounts, error }] = await Promise.all([
    supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle(),
    supabase
      .from("accounts")
      .select("id, name, type, opening_balance, currency")
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
  ]);

  if (error) {
    console.error("Unable to load accounts:", error.message);
  }

  const currency = profile?.currency ?? "NGN";
  const accountList = accounts ?? [];
  const total = accountList.reduce(
    (sum, account) => sum + Number(account.opening_balance ?? 0),
    0
  );

  return (
    <div className="nocfi-page">
      <PageHeader
        title="Accounts"
        description="Create the cash, bank and wallet accounts used by your transactions."
      />

     <AccountCreator currency={currency} userId={user.id} />

      <Card title="Total opening balance">
        <h2 className="nocfi-amount">{money(total, currency)}</h2>
        <p>{accountList.length} account(s)</p>
      </Card>

      <div className="nocfi-card-grid">
        {accountList.map((account) => (
          <Card key={account.id}>
            <div className="nocfi-row-between">
              <div>
                <h3>{account.name}</h3>
                <p>{account.type.replace("_", " ")}</p>
              </div>
              <Wallet size={22} />
            </div>
            <h2 className="nocfi-amount">
              {money(Number(account.opening_balance), account.currency || currency)}
            </h2>
          </Card>
        ))}
      </div>

      {accountList.length === 0 && (
        <Card>
          <div className="flex flex-col gap-2">
            <p>No accounts yet. Create your first account above before adding a transaction.</p>
            <p className="text-sm opacity-70">
              Examples: Cash, your bank account, or a mobile wallet such as OPay.
            </p>
          </div>
        </Card>
      )}

      {error && (
        <p className="nocfi-error" role="alert">
          Accounts could not be loaded. Refresh the page and try again.
        </p>
      )}
    </div>
  );
}
