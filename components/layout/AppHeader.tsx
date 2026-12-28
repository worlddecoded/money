import Link from "next/link";
import { Bell, Settings } from "lucide-react";

type AppHeaderProps = {
  userName?: string;
};

export default function AppHeader({
  userName,
}: AppHeaderProps) {
  const initial = userName?.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="nocfi-app-header">
      <Link href="/app" className="nocfi-header-brand" aria-label="NOCFI Home">
        <span className="nocfi-logo-mark">N</span>

        <span className="nocfi-logo-word">
          NOC<span>FI</span>
        </span>
      </Link>

      <div className="nocfi-header-actions">
        <Link
          href="/app/notifications"
          className="nocfi-header-icon"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </Link>

        <Link
          href="/app/settings"
          className="nocfi-header-icon"
          aria-label="Settings"
        >
          <Settings size={20} />
        </Link>

        <Link
          href="/app/settings"
          className="nocfi-profile-avatar"
          aria-label="Your profile"
        >
          {initial}
        </Link>
      </div>
    </header>
  );
}