import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("Cron configuration is incomplete: CRON_SECRET is missing.");
    return NextResponse.json({ error: "Cron service is not configured." }, { status: 503 });
  }

  // Verify Cron Secret header to prevent unauthorized trigger
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error(
      "Cron configuration is incomplete: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing."
    );
    return NextResponse.json({ error: "Points reset service is not configured." }, { status: 503 });
  }

  // Create the privileged client only after configuration and authorization are valid.
  // The service-role key must remain server-only and must never use NEXT_PUBLIC_.
  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

  try {
    // 1. Fetch current schedule configuration
    const { data: configData } = await supabaseAdmin
      .from("system_settings")
      .select("value")
      .eq("key", "points_reset_config")
      .single();

    const config = configData?.value || { enabled: true, schedule: "monthly" };

    if (!config.enabled) {
      return NextResponse.json({ message: "Points reset is disabled in system settings." });
    }

    // 2. Execute the database reset function
    const { data, error } = await supabaseAdmin.rpc("reset_all_user_points");

    if (error) throw error;

    return NextResponse.json({
      message: "Points reset completed successfully",
      result: data,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unable to reset points.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
