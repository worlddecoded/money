"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

type Notification = { id: string; title: string; message: string; created_at: string };

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/notifications", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error();
        setItems(result.data);
      } catch {
        setError("Could not load notifications. Check your connection and sign-in, then try again.");
      }
    }

    void load();
  }, []);

  return (
    <div className="nocfi-page">
      <PageHeader title="Notifications" description="Your alerts." />

      {error && <p className="nocfi-error" role="alert">{error}</p>}
      {!error && !items && <p>Loading notifications...</p>}
      {items?.length === 0 && (
        <EmptyState title="No notifications" description="New alerts will appear here." />
      )}

      {items?.map((item) => (
        <article key={item.id} className="nocfi-card">
          <h3>{item.title}</h3>
          <p>{item.message}</p>
          <small>{new Date(item.created_at).toLocaleDateString("en-NG")}</small>
        </article>
      ))}
    </div>
  );
}
