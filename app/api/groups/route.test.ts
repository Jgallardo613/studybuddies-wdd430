
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";
import { getGroupsPaginated } from "@/lib/groups";

vi.mock("@/lib/groups", () => ({
  getGroupsPaginated: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: {},
}))

const mockGetGroupsPaginated = vi.mocked(getGroupsPaginated);

const call = (qs = "") =>
  GET(new Request(`http://localhost/api/groups${qs}`));

describe("GET /api/groups", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the unfiltered list with default pagination", async () => {
    const groups = [{ id: 1 }];
    const pagination = {
      page: 1,
      pageSize: 6,
      totalItems: 1,
      totalPages: 1,
    };

    mockGetGroupsPaginated.mockResolvedValue({
      groups,
      pagination,
    } as Awaited<ReturnType<typeof getGroupsPaginated>>);

    const res = await call();

    expect(mockGetGroupsPaginated).toHaveBeenCalledWith("", "", 1, 6);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ groups, pagination });
  });

  it("filters by subject", async () => {
    mockGetGroupsPaginated.mockResolvedValue({
      groups: [],
      pagination: { page: 1, pageSize: 6, totalItems: 0, totalPages: 0 },
    } as Awaited<ReturnType<typeof getGroupsPaginated>>);

    await call("?subject=Math");

    expect(mockGetGroupsPaginated).toHaveBeenCalledWith("Math", "", 1, 6);
  });

  it("filters by text", async () => {
    mockGetGroupsPaginated.mockResolvedValue({
      groups: [],
      pagination: { page: 1, pageSize: 6, totalItems: 0, totalPages: 0 },
    } as Awaited<ReturnType<typeof getGroupsPaginated>>);

    await call("?q=algebra");

    expect(mockGetGroupsPaginated).toHaveBeenCalledWith("", "algebra", 1, 6);
  });

  it("combines filters and pagination", async () => {
    mockGetGroupsPaginated.mockResolvedValue({
      groups: [],
      pagination: { page: 2, pageSize: 6, totalItems: 12, totalPages: 2 },
    } as Awaited<ReturnType<typeof getGroupsPaginated>>);

    await call("?subject=Math&q=algebra&page=2");

    expect(mockGetGroupsPaginated).toHaveBeenCalledWith(
      "Math",
      "algebra",
      2,
      6
    );
  });

  it("returns 500 when the query fails", async () => {
    const err = new Error("db down");
    mockGetGroupsPaginated.mockRejectedValue(err);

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
