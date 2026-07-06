import { createClient } from "@/lib/supabase/client"

type ActionType = "create" | "update" | "delete" | "publish" | "unpublish" | "login" | "invite" | "role_change"
type EntityType = "news" | "posts" | "events" | "pages" | "media" | "navigation" | "homepage" | "settings" | "users" | "careers" | "job_applications"

interface LogActivityParams {
  action: ActionType
  entityType: EntityType
  entityId?: string
  entityTitle?: string
  details?: Record<string, unknown>
}

export function useActivityLog() {
  const supabase = createClient()

  const logActivity = async ({
    action,
    entityType,
    entityId,
    entityTitle,
    details,
  }: LogActivityParams) => {
    try {
      await supabase.rpc("log_activity", {
        p_action: action,
        p_entity_type: entityType,
        p_entity_id: entityId || null,
        p_entity_title: entityTitle || null,
        p_details: details || null,
      })
    } catch (error) {
      console.error("Failed to log activity:", error)
    }
  }

  return { logActivity }
}
