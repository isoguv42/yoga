export type ClassDeliveryType = "in_person" | "virtual_live" | "on_demand";

export type MaterialVisibility = "public" | "enrolled_only" | "private";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "refunded";

export type StudioRole = "owner" | "coach" | "assistant" | "member";

export interface Studio {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  theme: Record<string, unknown>;
  hero_media: Record<string, unknown> | null;
  published: boolean;
  published_version: number | null;
  created_at: string;
  updated_at: string;
}

export interface StudioVersion {
  id: string;
  version: number;
  label: string | null;
  description: string | null;
  blocks: Record<string, unknown>;
  ai_summary: string | null;
  created_by: string | null;
  created_at: string;
}

export interface ClassOccurrence {
  id: string;
  class_id: string;
  start_time: string;
  end_time: string;
  status: string;
  created_at: string;
}

export interface ClassRecord {
  id: string;
  studio_id: string;
  title: string;
  description: string | null;
  delivery_type: ClassDeliveryType;
  start_time: string | null;
  end_time: string | null;
  timezone: string | null;
  capacity: number | null;
  price_cents: number | null;
  currency: string | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  video_provider: string | null;
  video_room_id: string | null;
  video_config: Record<string, unknown>;
  materials_snapshot: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface ClassWithOccurrences extends ClassRecord {
  occurrences: ClassOccurrence[];
}

export interface MaterialRecord {
  id: string;
  studio_id: string;
  title: string;
  description: string | null;
  media_type: string;
  storage_path: string | null;
  external_url: string | null;
  visibility: MaterialVisibility;
  metadata: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingRecord {
  id: string;
  class_id: string;
  occurrence_id: string | null;
  student_id: string;
  status: BookingStatus;
  price_paid_cents: number | null;
  currency: string | null;
  access_pass: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface StudioMemberRecord {
  id: string;
  studio_id: string;
  user_id: string;
  role: StudioRole;
  joined_at: string;
}

export interface StudioWithVersions extends Studio {
  versions: StudioVersion[];
}

export interface AILogRecord {
  id: string;
  studio_id: string;
  actor_id: string | null;
  command: string;
  response: Record<string, unknown> | null;
  undo_snapshot: Record<string, unknown> | null;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  type: string;
  payload: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

