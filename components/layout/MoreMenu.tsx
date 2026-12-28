import Link from "next/link";
import {
  Landmark,
  Tags,
  ChartNoAxesCombined,
  Cloud,
  CreditCard,
  Settings,
  Bell,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const sections = [
  {
    title: "Financial management",
    items: [
      {
        label: "Accounts",
        description: "Manage your financial accounts",
        href: "/app/accounts",
        icon: Landmark,
      },
      {
        label: "Categories",
        description: "Organize income and expenses",
        href: "/app/categories",
        icon: Tags,
      },
      {
        label: "Reports",
        description: "Understand your financial activity",
        href: "/app/reports",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "Services",
    items: [
      {
        label: "Google Sheets Sync",
        description: "Manage your cloud backup",
        href: "/app/sync",
        icon: Cloud,
      },
      {
        label: "Subscription",
        description: "Manage your NOCFI membership",
        href: "/app/subscription",
        icon: CreditCard,
      },
    ],
  },
  {
    title: "Preferences",
    items: [
      {
        label: "Notifications",
        description: "View your alerts",
        href: "/app/notifications",
        icon: Bell,
      },
      {
        label: "Settings",
        description: "Manage your account and preferences",
        href: "/app/settings",
        icon: Settings,
      },
    ],
  },
];

export default function MoreMenu() {
  return (
    <div className="nocfi-more-menu">
      {sections.map((section) => (
        <section key={section.title} className="nocfi-more-section">
          <h2>{section.title}</h2>

          <div className="nocfi-more-list">
            {section.items.map(({ label, description, href, icon: Icon }) => (
              <Link href={href} key={href} className="nocfi-more-item">
                <span className="nocfi-more-item-icon">
                  <Icon size={21} />
                </span>

                <span className="nocfi-more-item-content">
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>

                <ChevronRight
                  size={19}
                  className="nocfi-more-chevron"
                />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <div className="nocfi-security-note">
        <ShieldCheck size={19} />
        <span>Your financial information is protected.</span>
      </div>
    </div>
  );
}