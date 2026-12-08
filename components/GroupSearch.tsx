"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

interface GroupSearchWrapperProps {
  initialSearch: string;
  onSearch?: (value: string) => void;
}

export default function GroupSearchWrapper({
  initialSearch,
  onSearch,
}: GroupSearchWrapperProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);

  function handleSearch(value: string) {
    if (onSearch) {
      onSearch(value);
      return;
    }

    const params = new URLSearchParams();

    if (value.trim()) {
      params.set("q", value.trim());
    }

    params.set("page", "1");

    router.push(`/study-groups?${params.toString()}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleSearch(search.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <label htmlFor="group-search" className="sr-only">
        Search study groups
      </label>

      <input
        id="group-search"
        type="search"
        placeholder="Search by group name or subject..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <button type="submit" className="primary-button">
        Search
      </button>

      {search && (
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setSearch("");
            handleSearch("");
          }}
        >
          Clear
        </button>
      )}
    </form>
  );
}
