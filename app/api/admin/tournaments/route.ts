// app/api/admin/tournaments/route.ts
import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

function unavailableResponse() {
  return NextResponse.json({ error: "Supabase service is not configured." }, { status: 503 });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured) return unavailableResponse();

  try {
    const body = await request.json();
    const { title, game_title, prize_pool, entry_fee, max_slots, status } = body;

    if (!title || !game_title || !prize_pool) {
      return NextResponse.json({ error: "Missing required tournament parameters" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("tournaments")
      .insert([
        {
          title,
          game_title,
          prize_pool,
          entry_fee: entry_fee || "Free",
          max_slots: max_slots || 32,
          current_slots: 0,
          status: status || "upcoming", // 'upcoming', 'active', 'completed'
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, tournament: data }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  if (!isSupabaseConfigured) return unavailableResponse();

  try {
    const { data, error } = await supabase
      .from("tournaments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ tournaments: data }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
