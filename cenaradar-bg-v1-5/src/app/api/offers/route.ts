import { offers } from "@/data/offers";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    demo: true,
    version: "0.1.5",
    count: offers.length,
    offers
  });
}
