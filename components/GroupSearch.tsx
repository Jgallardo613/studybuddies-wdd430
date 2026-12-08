"use client";

import { useRouter } from "next/navigation";

import GroupSearch from "@/components/GroupSearch";

interface GroupSearchWrapperProps {
  initialSearch: string;
}

export default function GroupSearchWrapper({
  initialSearch,
}: GroupSearchWrapperProps) {
  const router = useRouter();

  function handleSearch(value: string) {
    const params = new URLSearchParams();

    if (value.trim()) {
      params.set("q", value.trim());
    }

    params.set("page", "1");

    router.push(`/study-groups?${params.toString()}`);
  }

  return (
    <GroupSearch initialSearch={initialSearch} onSearch={handleSearch} />
  );
}
