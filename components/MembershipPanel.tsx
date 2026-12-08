"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface MembershipPanelProps {
  groupId: number;
  initialIsMember: boolean;
  initialMemberCount: number;
  maxMembers: number;
  initialIsFull: boolean;
  isOwner: boolean;
  userId?: number | null;
}

type Feedback = { type: "success" | "error"; text: string; needsLogin?: boolean } | null;

export default function MembershipPanel({
  groupId,
  initialIsMember,
  initialMemberCount,
  maxMembers,
  initialIsFull,
  isOwner,
  userId = null,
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
      const headers: Record<string, string> = {};
      if (userId != null) {
        headers["x-user-id"] = String(userId);
      }

      const res = await fetch(
        action === "join"
          ? `/api/groups/${groupId}/members`
          : `/api/groups/${groupId}/members/me`,
        {
          method: action === "join" ? "POST" : "DELETE",
          headers,
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            res.status === 401
              ? "Please log in to join or leave this group."
              : data.message ?? "Something went wrong.",
          needsLogin: res.status === 401,
        });
        setConfirmingLeave(false);
        return;
      }

      setIsMember(data.group.isMember);
      setMemberCount(data.group.memberCount);
      setIsFull(data.group.isFull);
      setConfirmingLeave(false);
      setFeedback({
        type: "success",
        text:
          action === "join"
            ? "You joined this study group."
            : "You left this study group.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error — please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Membership</p>
          <p className="text-lg font-semibold text-slate-900">
            {memberCount} / {maxMembers} members
          </p>
        </div>

        {isOwner ? (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            You own this group
          </span>
        ) : isMember ? (
          confirmingLeave ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Leave group?</span>
              <button
                type="button"
                disabled={pending}
                onClick={() => send("leave")}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {pending ? "Leaving..." : "Yes, leave"}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmingLeave(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmingLeave(true)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Leave Group
            </button>
          )
        ) : (
          <button
            type="button"
            disabled={pending || isFull}
            onClick={() => send("join")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {pending ? "Joining..." : isFull ? "Group Full" : "Join Group"}
          </button>
        )}
      </div>

      {feedback && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            feedback.type === "error" ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {feedback.text}{" "}
          {feedback.needsLogin && (
            <Link href="/login" className="underline font-medium">
              Log in
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
