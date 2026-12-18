import { NextResponse } from "next/server";
import { getServerMailConfig, getStorePublicConfig } from "@/config/store";

export async function GET() {
  const store = getStorePublicConfig();
  const mail = getServerMailConfig();
  return NextResponse.json({
    store,
    mailConfigured: mail.configured,
  });
}
