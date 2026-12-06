
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";
import { getGroups } from "../../../lib/groups";
import type { StudyGroupWithOwner } from "../../../lib/types";

vi.mock("../../../lib/groups", () => ({ getGroups: vi.fn() }));

const mockGetGroups = vi.mocked(getGroups);

const call = (qs = "") =>
  GET(new Request(`http://localhost/api/groups${qs}`));

describe("GET /api/groups", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the unfiltered list", async () => {
    const groups: StudyGroupWithOwner[] = [
      {
        id: 1,
        name: "Math Study Group",
        description: "Algebra practice",
        subject: "Math",
        owner_id: 1,
        owner_name: "Test User",
        created_at: "2026-12-06T00:00:00.000Z",
      },
    ];

    mockGetGroups.mockResolvedValue(groups);

    const res = await call();

    expect(mockGetGroups).toHaveBeenCalledWith("", "");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ groups });
  });

  it("filters by subject", async () => {
    mockGetGroups.mockResolvedValue([]);
    await call("?subject=Math");
    expect(mockGetGroups).toHaveBeenCalledWith("Math", "");
  });

  it("filters by text", async () => {
    mockGetGroups.mockResolvedValue([]);
    await call("?q=algebra");
    expect(mockGetGroups).toHaveBeenCalledWith("", "algebra");
  });

  it("combines subject and text filters", async () => {
    mockGetGroups.mockResolvedValue([]);
    await call("?subject=Math&q=algebra");
    expect(mockGetGroups).toHaveBeenCalledWith("Math", "algebra");
  });

  it("returns 500 and logs when the query fails", async () => {
    const err = new Error("db down");
    mockGetGroups.mockRejectedValue(err);

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await call();

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "SERVER_ERROR",
      message: "Could not load groups.",
    });

    expect(spy).toHaveBeenCalledWith(expect.any(String), err);
    spy.mockRestore();
  });
});
