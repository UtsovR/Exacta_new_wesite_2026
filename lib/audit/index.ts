import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json, TableInsert } from "@/lib/supabase";

export type AuditLogInput = Omit<
  TableInsert<"audit_logs">,
  "id" | "created_at"
>;

export async function createAuditLog(
  supabase: SupabaseClient<Database>,
  input: AuditLogInput
) {
  return supabase.from("audit_logs").insert({
    ...input,
    metadata: input.metadata ?? ({} satisfies Json)
  });
}
