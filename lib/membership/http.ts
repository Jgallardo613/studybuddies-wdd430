import { NextResponse } from "next/server";
import { parseId } from "./ids";

/** One error shape for every membership response: { error: { code, message } } */
export function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Turn the [groupId] URL segment into a number, or null if it is not a safe integer. */
export const parseGroupId = parseId;
