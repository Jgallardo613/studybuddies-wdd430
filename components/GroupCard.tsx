"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { StudyGroup } from "@/lib/types";

interface GroupCardProps {
  group: StudyGroup;
  initialIsMember?: boolean;
  isOwner?: boolean;
}

export default function GroupCard({
  group,
  initialIsMember = false,
  isOwner = false,
}: GroupCardProps) {
  const router = useRouter();
  const [isMember, setIsMember] = useState(initialIsMember);
  const [memberCount, setMemberCount] = useState(group.memberCount ?? 0);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    isError?: boolean;
    needsLogin?: boolean;
  } | null>(null);

  async function handleMembership(action: "join" | "leave") {
    setPending(true);
    setFeedback(null);

    try {
      const res = await fetch(
        action === "join"
          ? `/api/groups/${group.id}/members`
          : `/api/groups/${group.id}/members/me`,
        {
          method: action === "join" ? "POST" : "DELETE",
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          text:
            res.status === 401
              ? "Please log in to join this group."
              : data.message ?? "Could not update membership.",
          isError: true,
          needsLogin: res.status === 401,
        });
        return;
      }

      setIsMember(data.group.isMember);
      setMemberCount(data.group.memberCount);
      setFeedback({
        text: action === "join" ? "Joined group!" : "Left group.",
      });
      router.refresh();
    } catch {
      setFeedback({
        text: "Network error — please try again.",
        isError: true,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="group-card">
      <div className="group-card-top">
        <span className="group-subject">{group.subject}</span>

        {group.visibility && (
          <span className="group-visibility">{group.visibility}</span>
        )}
      </div>

      <h2>{group.name}</h2>

      <p className="group-description">
        {group.description || "Join this group to study together."}
      </p>

      <div className="group-card-bottom">
        <span className="member-count">
          {memberCount} {memberCount === 1 ? "member" : "members"}
        </span>

        <div className="flex items-center gap-3">
          {!isOwner && (
            <button
              type="button"
              disabled={pending}
              onClick={() => handleMembership(isMember ? "leave" : "join")}
              className={
                isMember
                  ? "rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  : "rounded-lg bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              }
            >
              {pending
                ? isMember
                  ? "Leaving..."
                  : "Joining..."
                : isMember
                  ? "Leave Group"
                  : "Join Group"}
            </button>
          )}

          <Link href={`/groups/${group.id}`} className="text-link">
            Open group →
          </Link>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className={`mt-2 text-xs ${
            feedback.isError ? "text-red-600" : "text-emerald-700"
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
    </article>
  );
}
