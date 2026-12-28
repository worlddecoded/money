import Link from "next/link";
import {
  Plus,
  ArrowLeftRight,
  Target,
  ChartNoAxesCombined,
} from "lucide-react";

const actions = [
  {
    title: "Add transaction",
    description: "Record income or expenses",
    href: "/app/transactions/new",
    icon: Plus,
  },
  {
    title: "View activity",
    description: "Review your transactions",
    href: "/app/transactions",
    icon: ArrowLeftRight,
  },
  {
    title: "Savings goals",
    description: "Track your targets",
    href: "/app/goals",
    icon: Target,
  },
  {
    title: "Financial reports",
    description: "Understand your money",
    href: "/app/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function QuickActions() {
  return (
    <div className="nocfi-quick-actions">
      {actions.map(({ title, description, href, icon: Icon }) => (
        <Link href={href} key={href} className="nocfi-quick-action">
          <span className="nocfi-quick-icon">
            <Icon size={20} />
          </span>

          <span>
            <strong>{title}</strong>
            <small>{description}</small>
          </span>
        </Link>
      ))}
    </div>
  );
}