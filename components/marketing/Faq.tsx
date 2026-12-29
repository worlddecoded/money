import { ADMIN_EMAIL } from "@/lib/google/messages";

const QUESTIONS: [string, React.ReactNode][] = [
  ["What is NOCFI?", "NOCFI is a personal finance tracker by Noctarha. You record income and expenses, organise them by account and category, set budgets and savings goals, and view reports."],
  ["Is NOCFI a bank or digital wallet?", "No. NOCFI is a tracking tool. The accounts you add are labels for money you keep elsewhere, such as a bank, a mobile wallet or cash."],
  ["Does NOCFI hold my money?", "No. NOCFI does not receive, hold or move your funds. The only payment you make to NOCFI is your subscription, processed by Flutterwave."],
  ["How does Google Sheets synchronisation work?", "You connect your Google account and NOCFI creates a spreadsheet for your records. When you’re online, NOCFI reads the sheet, updates the copy on your device and sends up your changes. If the same record was changed in two places, the most recently updated version is kept."],
  ["Can I use NOCFI without an internet connection?", "Yes, after you have signed in and finished setup on the device while online. You can view, add, edit and delete records offline, and they sync when you reconnect. Creating an account, connecting Google and managing your subscription need internet."],
  ["Where are my financial records stored?", "On your device, in your browser’s storage, and in your own Google Sheet. NOCFI’s account database does not store your transactions, accounts, categories, budgets or goals."],
  ["Do I need a Google account?", "Yes. Connecting one is a required part of setup, because Google Sheets is how your records are backed up and synchronised."],
  ["What happens if I lose access to my Google account?", <>Records already on your device stay there, but they can no longer sync. NOCFI will not create a replacement spreadsheet on its own. Contact <a href={`mailto:${ADMIN_EMAIL}`}>{ADMIN_EMAIL}</a> about recovery. We can’t promise that data lost from your Google account can be restored.</>],
  ["Can I use NOCFI on Android?", "Yes. Open NOCFI in Chrome or another modern browser, and install it when prompted or from the browser menu."],
  ["Can I use NOCFI on iPhone?", "Yes, on iPhone and iPad. Open NOCFI in Safari, tap Share, choose Add to Home Screen, tap Add, then open it from your Home Screen."],
  ["Can I install NOCFI on my computer?", "Yes, in browsers that support installing web apps, such as Chrome and Edge, and Safari on recent versions of macOS. Other browsers can still use NOCFI in a tab."],
  ["How much does NOCFI cost?", "₦750 per month, paid through Flutterwave."],
  ["How do I cancel my subscription?", "NOCFI does not charge you automatically. Each month is a separate payment that you start yourself, so to stop, don’t make another payment."],
  ["Is my financial information private?", <>Your records are not stored in NOCFI’s database. They do pass through NOCFI’s server while syncing with your Google Sheet, and anyone who can unlock your device or access your Google account may be able to see them. Your Google connection token is stored encrypted. Read the <a href="/privacy">privacy policy</a> for details.</>],
  ["What happens if I change my phone?", "Sign in on the new phone and your synced records download from your Google Sheet. Changes that had not synced yet stay on the old phone, so connect it to the internet and sync before you switch."],
];

export default function Faq() {
  return (
    <section className="nocfi-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Questions people ask</h2>
      {QUESTIONS.map(([question, answer]) => (
        <details key={question} name="faq">
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
