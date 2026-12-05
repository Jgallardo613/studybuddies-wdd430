"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface MembershipPanelProps {
  groupId: number;
  initialIsMember: boolean;
  initialMemberCount: number;
  maxMembers: number;
  initialIsFull: boolean;
  isOwner: boolean;
  /** TEMPORARY: sent as the x-user-id header until login sessions exist (#16). */
  userId: number;
}

type Feedback = { type: "success" | "error"; text: string } | null;

export default function MembershipPanel({
  groupId,
  initialIsMember,
  initialMemberCount,
  maxMembers,
  initialIsFull,
  isOwner,
  userId,
}: MembershipPanelProps) {
  const router = useRouter();
  const [isMember, setIsMember] = useState(initialIsMember);
  const [memberCount, setMemberCount] = useState(initialMemberCount);
  const [isFull, setIsFull] = useState(initialIsFull);
  const [pending, setPending] = useState(false);
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function send(action: "join" | "leave") {
    setPending(true);
    setFeedback(null);

    try {
      const response = await fetch(
        action === "join"
          ? `/api/groups/${groupId}/members`
          : `/api/groups/${groupId}/members/me`,
        {
          method: action === "join" ? "POST" : "DELETE",
          headers: { "x-user-id": String(userId) },
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data?.error?.message ?? "Something went wrong. Please try again.",
        });
        return;
      }

      setIsMember(data.group.isMember);
      setMemberCount(data.group.memberCount);
      setIsFull(data.group.isFull);
      setFeedback({
        type: "success",
        text: data.group.isMember ? "You joined this group." : "You left this group.",
      });
      // Re-read the page data so the member list updates too.
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "We could not reach the server. Check your connection and try again.",
      });
    } finally {
      setPending(false);
      setConfirmingLeave(false);
    }
  }

  const baseButton =
    "w-full rounded-lg px-4 py-3 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <section
      aria-labelledby="membership-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="membership-heading" className="text-lg font-bold text-slate-900">
        Membership
      </h2>

      <p className="mt-1 text-slate-700">
        <span className="text-3xl font-bold text-slate-900">{memberCount}</span>{" "}
        of {maxMembers} members
      </p>

      <div className="mt-5">
        {isOwner ? (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950 ring-1 ring-amber-300">
            You own this group. Transfer ownership or delete the group before you can leave it.
          </p>
        ) : !isMember && isFull ? (
          <>
            <button
              type="button"
              disabled
              aria-describedby="full-note"
              className={`${baseButton} bg-slate-300 text-slate-900`}
            >
              Group is full
            </button>
            <p id="full-note" className="mt-2 text-sm text-slate-700">
              This group has reached its limit of {maxMembers} members.
            </p>
          </>
        ) : !isMember ? (
          <button
            type="button"
            onClick={() => send("join")}
            disabled={pending}
            aria-busy={pending}
            className={`${baseButton} bg-blue-700 text-white hover:bg-blue-800`}
          >
            {pending ? "Joining…" : "Join group"}
          </button>
        ) : confirmingLeave ? (
          <div role="group" aria-label="Confirm leaving this group" className="space-y-3">
            <p className="font-semibold text-slate-900">Leave this group?</p>
            <button
              type="button"
              onClick={() => send("leave")}
              disabled={pending}
              aria-busy={pending}
              className={`${baseButton} bg-red-700 text-white hover:bg-red-800`}
            >
              {pending ? "Leaving…" : "Yes, leave"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingLeave(false)}
              disabled={pending}
              className={`${baseButton} border border-slate-300 bg-white text-slate-900 hover:bg-slate-100`}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <span aria-hidden="true">✓</span> You are a member of this group
            </p>
            <button
              type="button"
              onClick={() => setConfirmingLeave(true)}
              className={`${baseButton} border border-red-700 bg-white text-red-800 hover:bg-red-50`}
            >
              Leave group
            </button>
          </div>
        )}
      </div>

      {/* Announced by screen readers whenever the result changes. */}
      <p
        role={feedback?.type === "error" ? "alert" : "status"}
        aria-live="polite"
        className={`mt-3 min-h-6 text-sm font-medium ${
          feedback?.type === "error" ? "text-red-800" : "text-emerald-800"
        }`}
      >
        {feedback?.text}
      </p>
    </section>
  );
}
