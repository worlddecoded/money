import { redirect } from "next/navigation";

/** Legacy route. It read financial records from Supabase; accounts now live on the device. */
export default function LegacyAccountsPage() {
  redirect("/app/accounts");
}
