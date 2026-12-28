"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  ArrowLeftRight,
  ChartNoAxesCombined,
  CreditCard,
  Settings,
} from "lucide-react";

const navigation = [
 
  {
    label: "Activity",
    href: "/app/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Reports",
    href: "/app/reports",
    icon: ChartNoAxesCombined,
  },
   {
    label: "Home",
    href: "/app",
    icon: House,
  },
  {
    label: "Plan",
    href: "/app/subscription",
    icon: CreditCard,
  },
  {
    label: "Settings",
    href: "/app/settings",
    icon: Settings,
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="nocfi-bottom-nav" aria-label="Main navigation">
      {navigation.map(({ label, href, icon: Icon }) => {
        const active =
          href === "/app"
            ? pathname === "/app"
            : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            className={`nocfi-bottom-nav-item ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={21} strokeWidth={active ? 2.5 : 1.8} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}