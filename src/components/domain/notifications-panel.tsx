"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { readApiError } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";

interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  createdAt: string;
  readAt?: string;
}

export function NotificationsPanel() {
  const [items, setItems] = useState<Notification[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/v1/notifications")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        return (await response.json()) as { data: Notification[] };
      })
      .then((payload) => {
        if (active) setItems(payload.data.slice(0, 5));
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load notifications.");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <CardHeader title="Notifications" description="Delivery of in-app, email, and WhatsApp messages is wired in the next integration step." />
      {error ? <p role="alert" className="text-sm text-rose-800">{error}</p> : null}
      {items.length === 0 && !error ? <p className="text-sm text-coffee/75">No notifications yet.</p> : null}
      <ul className="divide-y divide-beige">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 py-3 text-sm first:pt-0 last:pb-0">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-coffee">{item.title}</p>
                <span className="text-xs text-coffee/75">{formatDate(item.createdAt)}</span>
              </div>
              <p className="mt-1 leading-relaxed text-coffee/75">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
