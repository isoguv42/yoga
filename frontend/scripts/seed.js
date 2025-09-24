import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error("Missing Supabase credentials. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function upsert(table, payload, options = {}) {
  const query = supabase.from(table).upsert(payload, options).select();
  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return data;
}

async function insert(table, payload) {
  const { data, error } = await supabase.from(table).insert(payload).select();
  if (error) {
    throw error;
  }
  return data;
}

async function main() {
  const instructorId = "6fffb26f-86dd-4dc6-9abc-948cb599edb3";

  await upsert(
    "profiles",
    {
      user_id: instructorId,
      display_name: "Maya Reyes",
      bio: "Founder of FlowState Yoga. 200h RYT, prenatal specialist, and breathwork coach focused on mindful movement and sustainable growth.",
      avatar_url:
        "https://images.unsplash.com/photo-1556817411-31ae72fa3ea0?auto=format&fit=crop&w=600&q=80",
      specialties: ["Vinyasa", "Prenatal", "Breathwork"],
      certifications: ["RYT-200", "Prenatal Yoga Alliance"],
      social_links: {
        instagram: "https://instagram.com/flowstate.maya",
        website: "https://flowstate.studio",
        youtube: "https://youtube.com/@flowstateflow",
      },
    },
    { onConflict: "user_id" },
  );

  await upsert(
    "studios",
    {
      id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
      owner_id: instructorId,
      slug: "flowstate-yoga",
      title: "FlowState Yoga Studio",
      subtitle: "Mindful movement for busy creatives—merge breath, flow, and community.",
      theme: {
        accentColor: "#ff8c42",
        background: "#fdfdfb",
        hero: {
          variant: "sunrise-gradient",
        },
      },
      hero_media: {
        type: "image",
        src: "https://images.unsplash.com/photo-1526401281623-7aeef2181c6d?auto=format&fit=crop&w=1200&q=80",
        alt: "Sunlit studio with yoga mats",
      },
      published: true,
      published_version: 1,
    },
    { onConflict: "id" },
  );

  await supabase
    .from("studio_members")
    .upsert(
      {
        id: "a20434a2-fca7-4e1b-93ae-79a5d4c5f531",
        studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
        user_id: instructorId,
        role: "owner",
      },
      { onConflict: "studio_id,user_id" },
    )
    .select();

  await supabase
    .from("studio_versions")
    .upsert(
      {
        id: "d9f3d7a0-0fb9-4ad9-9f2d-2bb19f9e437f",
        studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
        version: 1,
        label: "Launch layout",
        description:
          "Hero, instructor bio, live schedule, pricing, testimonials, and on-demand flow library.",
        blocks: {
          sections: [
            {
              type: "hero",
              headline: "Move with clarity, breathe with intention.",
              cta: {
                label: "Book your first class free",
                href: "/studio/flowstate-yoga/book",
              },
            },
            {
              type: "bio",
              headline: "Meet Maya",
              content:
                "Creative director turned yoga instructor blending mindful flow, mobility, and breathwork.",
            },
            {
              type: "schedule",
              headline: "This week's live sessions",
              source: "classes",
            },
            {
              type: "pricing",
              plans: [
                {
                  name: "Monthly Unlimited",
                  price: 129,
                  features: ["All live classes", "On-demand library", "Community chat"],
                },
                {
                  name: "Drop-In",
                  price: 25,
                  features: ["Any live class", "48h replay"],
                },
              ],
            },
            {
              type: "testimonials",
              entries: [
                {
                  quote: "Maya's classes ground me before big creative presentations.",
                  author: "Jules — Product Designer",
                },
              ],
            },
          ],
        },
        ai_summary:
          "Focus on choice architecture: clear hero CTA, social proof, and distinct recurring vs. drop-in paths.",
        created_by: instructorId,
      },
      { onConflict: "studio_id,version" },
    );

  await supabase
    .from("materials")
    .upsert(
      [
        {
          id: "f52f7f5a-9690-4a78-b1a7-96fdde26f481",
          studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
          title: "Foundations Flow — 30 min",
          description: "Gentle vinyasa to reset posture and nervous system.",
          media_type: "video",
          external_url: "https://player.vimeo.com/video/76979871",
          visibility: "enrolled_only",
          metadata: {
            lengthMinutes: 30,
            equipment: ["Mat", "Blocks optional"],
          },
          created_by: instructorId,
        },
        {
          id: "8aa35337-83d9-4f02-bb4f-c909d0c81f2c",
          studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
          title: "Creative Pause Breathwork",
          description: "Five-minute box breathing audio reset for mid-day focus.",
          media_type: "audio",
          external_url: "https://assets.mixkit.co/music/preview/mixkit-zen-garden-hip-hop-asset-281.wav",
          visibility: "public",
          metadata: {
            lengthMinutes: 5,
            tempo: "slow",
          },
          created_by: instructorId,
        },
      ],
      { onConflict: "id" },
    );

  await supabase
    .from("classes")
    .upsert(
      [
        {
          id: "af8fde1d-7d52-4f09-bd79-a5d29b56fb68",
          studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
          title: "Sunrise Power Flow",
          description: "Energizing vinyasa with breath pacing and core ignition.",
          delivery_type: "virtual_live",
          start_time: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
          end_time: new Date(Date.now() + 37 * 60 * 60 * 1000).toISOString(),
          timezone: "America/Los_Angeles",
          capacity: 24,
          price_cents: 2000,
          currency: "USD",
          is_recurring: true,
          recurrence_rule: "FREQ=WEEKLY;BYDAY=MO,WE,FR",
          video_provider: "daily",
          video_room_id: "flowstate-sunrise",
          video_config: { roomUrl: "https://flowstate.daily.co/sunrise" },
          materials_snapshot: { materials: ["f52f7f5a-9690-4a78-b1a7-96fdde26f481"] },
        },
        {
          id: "5a653bc6-a37c-4e0e-a0f9-1333712fbadb",
          studio_id: "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e",
          title: "Creative Reset Yin",
          description: "Slow yin session to unwind hips and shoulders after long desk days.",
          delivery_type: "on_demand",
          price_cents: 1500,
          currency: "USD",
          is_recurring: false,
          video_provider: "vimeo",
          video_room_id: "flowstate-reset",
          video_config: { videoUrl: "https://player.vimeo.com/video/76979871" },
          materials_snapshot: { materials: ["8aa35337-83d9-4f02-bb4f-c909d0c81f2c"] },
        },
      ],
      { onConflict: "id" },
    );

  await insert("class_occurrences", [
    {
      id: "9a40b9d0-6e82-4f0d-b0fa-32db06d4070a",
      class_id: "af8fde1d-7d52-4f09-bd79-a5d29b56fb68",
      start_time: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
      end_time: new Date(Date.now() + 37 * 60 * 60 * 1000).toISOString(),
      status: "scheduled",
    },
    {
      id: "f4f5f9cf-78db-4ed6-a69d-aa76a89c0dc1",
      class_id: "af8fde1d-7d52-4f09-bd79-a5d29b56fb68",
      start_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000).toISOString(),
      end_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000).toISOString(),
      status: "scheduled",
    },
  ]).catch((error) => {
    if (error.code === "23505") {
      return;
    }
    throw error;
  });

  await supabase
    .from("class_materials")
    .upsert(
      [
        {
          class_id: "af8fde1d-7d52-4f09-bd79-a5d29b56fb68",
          material_id: "f52f7f5a-9690-4a78-b1a7-96fdde26f481",
        },
        {
          class_id: "5a653bc6-a37c-4e0e-a0f9-1333712fbadb",
          material_id: "8aa35337-83d9-4f02-bb4f-c909d0c81f2c",
        },
      ],
      { onConflict: "class_id,material_id" },
    );
}

try {
  await main();
  console.log("Seed data applied successfully.");
} catch (error) {
  console.error("Failed to seed Supabase:", error);
  process.exit(1);
}

