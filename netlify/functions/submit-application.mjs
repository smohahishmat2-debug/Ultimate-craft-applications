import { createClient } from "@supabase/supabase-js";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const reply = (statusCode, data) => ({ statusCode, headers, body: JSON.stringify(data) });

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed." });

  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const webhook = process.env.DISCORD_WEBHOOK_URL;
    if (!url || !key || !webhook) {
      console.error("Missing required environment variables.");
      return reply(500, { error: "إعدادات الخادم غير مكتملة. تواصل مع الإدارة." });
    }

    let body;
    try { body = JSON.parse(event.body || "{}"); }
    catch { return reply(400, { error: "بيانات الطلب غير صالحة." }); }

    const gamertag = String(body.gamertag || "").trim();
    const platform = String(body.platform || "").trim();
    const discordUsername = String(body.discord_username || "").trim();
    const reason = String(body.reason || "").trim();

    if (!gamertag || gamertag.length > 32) return reply(400, { error: "اسم اللاعب مطلوب وبحد أقصى 32 حرفًا." });
    if (!["Bedrock", "Java"].includes(platform)) return reply(400, { error: "منصة اللعب غير صالحة." });
    if (discordUsername.length > 80) return reply(400, { error: "اسم Discord طويل جدًا." });
    if (reason.length < 10 || reason.length > 1000) return reply(400, { error: "سبب التقديم يجب أن يكون بين 10 و1000 حرف." });

    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: application, error } = await supabase.from("applications").insert({
      gamertag, platform, discord_username: discordUsername || null, reason, status: "Pending"
    }).select("id, created_at").single();

    if (error) {
      console.error("Supabase insert failed:", error.message);
      return reply(500, { error: "تعذر حفظ الطلب. تحقق من إعدادات Supabase وحاول لاحقًا." });
    }

    const discordPayload = {
      username: "Ultimate Craft Applications",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: "📥 طلب انضمام جديد", color: 5763719,
        fields: [
          { name: "🎮 Gamertag", value: gamertag, inline: true },
          { name: "🕹️ Platform", value: platform, inline: true },
          { name: "💬 Discord", value: discordUsername || "غير متوفر", inline: true },
          { name: "📝 سبب التقديم", value: reason, inline: false },
          { name: "📌 الحالة", value: "Pending", inline: true },
          { name: "🆔 Application ID", value: application.id, inline: false }
        ],
        timestamp: application.created_at,
        footer: { text: "ULTIMATE CRAFT SMP" }
      }]
    };

    try {
      const discordResponse = await fetch(webhook, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(discordPayload)
      });
      if (!discordResponse.ok) {
        console.error("Discord webhook status:", discordResponse.status);
        return reply(200, { message: "تم حفظ طلبك، لكن تعذر إرسال إشعار Discord للإدارة." });
      }
    } catch (err) {
      console.error("Discord webhook failed:", err.message);
      return reply(200, { message: "تم حفظ طلبك، لكن تعذر إرسال إشعار Discord للإدارة." });
    }

    return reply(200, { message: "تم إرسال طلبك بنجاح! انتظر مراجعة الإدارة." });
  } catch (err) {
    console.error("Unexpected function error:", err);
    return reply(500, { error: "حدث خطأ غير متوقع. حاول مرة أخرى." });
  }
}