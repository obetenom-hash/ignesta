import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Messages — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminMessagesPage() {
  const messages = await prisma.contactInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">Messages</h1>
      <p className="mt-2 text-sm text-off-black/60">
        Inquiries submitted through the homepage contact form.
      </p>

      <div className="mt-8 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-medium text-black">{m.name}</span>
                <span className="ml-3 text-sm text-off-black/60">{m.email}</span>
                {m.phone && (
                  <span className="ml-3 text-sm text-off-black/60">{m.phone}</span>
                )}
              </div>
              <span className="text-xs text-off-black/45">
                {m.createdAt.toLocaleString("en-NG", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-off-black/80">
              {m.message}
            </p>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-off-black/50">
            No messages yet.
          </p>
        )}
      </div>
    </div>
  );
}
