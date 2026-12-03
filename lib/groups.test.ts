import { describe, it, expect, vi, beforeEach } from "vitest";
import sql from "./db";
import { getGroups } from "./groups";

vi.mock("./db", () => ({ default: vi.fn() }));
const mockSql = vi.mocked(sql) as unknown as ReturnType<typeof vi.fn>;

// values passed into the tagged template: [subject, subject, q, search, search]
const values = () => mockSql.mock.calls[0].slice(1);

describe("getGroups", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSql.mockResolvedValue([]);
  });

  it("unfiltered: empty subject and query", async () => {
    await getGroups();
    expect(values()).toEqual(["", "", "", "%%", "%%"]);
  });

  it("subject filter", async () => {
    await getGroups("Math");
    expect(values().slice(0, 2)).toEqual(["Math", "Math"]);
  });

  it("text filter wraps the query in wildcards", async () => {
    await getGroups("", "algebra");
    expect(values().slice(2)).toEqual(["algebra", "%algebra%", "%algebra%"]);
  });

  it("combined filters", async () => {
    await getGroups("Math", "algebra");
    expect(values()).toEqual(["Math", "Math", "algebra", "%algebra%", "%algebra%"]);
  });

  it("escapes % and _ so they match literally", async () => {
    await getGroups("", "100%_done");
    expect(values()[3]).toBe("%100\\%\\_done%");
  });

  it("propagates database errors", async () => {
    mockSql.mockRejectedValue(new Error("db down"));
    await expect(getGroups()).rejects.toThrow("db down");
  });
});
