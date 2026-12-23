import { useState } from "react";
import { Pickaxe, Gamepad2, User, MessageCircle, Send, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export default function App() {
  const [form, setForm] = useState({ gamertag: "", platform: "Bedrock", discord_username: "", reason: "" });
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  function updateField(e) {
    setForm(current => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function submitApplication(e) {
    e.preventDefault();
    setMessage("");
    if (!acceptedRules) {
      setMessage("يجب الموافقة على قوانين السيرفر أولاً.");
      setMessageType("error");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/.netlify/functions/submit-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "حدث خطأ أثناء إرسال الطلب.");
      setMessage(result.message || "تم إرسال طلبك بنجاح! انتظر مراجعة الإدارة.");
      setMessageType("success");
      setForm({ gamertag: "", platform: "Bedrock", discord_username: "", reason: "" });
      setAcceptedRules(false);
    } catch (err) {
      setMessage(err.message || "تعذر الاتصال بالخادم. حاول مرة أخرى.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return <main className="page">
    <header className="hero">
      <div className="logo"><Pickaxe size={35} /></div>
      <span className="tag">OFFICIAL APPLICATION PORTAL</span>
      <h1>ULTIMATE CRAFT <span>SMP</span></h1>
      <p>عالم جديد، مغامرات جديدة، ومجتمع ينتظرك!</p>
      <div className="features">
        <span><Gamepad2 size={17}/> Minecraft</span>
        <span><ShieldCheck size={17}/> مجتمع آمن</span>
        <span><Sparkles size={17}/> مغامرات</span>
      </div>
    </header>
    <section className="application">
      <div className="section-title"><h2>طلب الانضمام</h2><p>املأ البيانات التالية للتقديم على السيرفر.</p></div>
      <form onSubmit={submitApplication}>
        <label><span><User size={17}/> اسم اللاعب (Gamertag)</span>
          <input name="gamertag" value={form.gamertag} onChange={updateField} placeholder="اكتب اسمك في Minecraft" maxLength={32} autoComplete="off" required />
        </label>
        <label><span><Gamepad2 size={17}/> منصة اللعب</span>
          <select name="platform" value={form.platform} onChange={updateField}>
            <option value="Bedrock">Minecraft Bedrock</option><option value="Java">Minecraft Java</option>
          </select>
        </label>
        <label><span><MessageCircle size={17}/> اسم Discord (اختياري)</span>
          <input name="discord_username" value={form.discord_username} onChange={updateField} placeholder="مثال: username" maxLength={80} autoComplete="off" />
        </label>
        <label><span><Sparkles size={17}/> لماذا تريد الانضمام؟</span>
          <textarea name="reason" value={form.reason} onChange={updateField} placeholder="عرفنا بنفسك ولماذا تريد الانضمام..." rows={5} minLength={10} maxLength={1000} required />
        </label>
        <label className="rules"><input type="checkbox" checked={acceptedRules} onChange={e => setAcceptedRules(e.target.checked)} /><span>أوافق على احترام قوانين السيرفر والمجتمع.</span></label>
        <button type="submit" disabled={loading}>{loading ? "جارٍ إرسال الطلب..." : "إرسال طلب التقديم"} {!loading && <Send size={18}/>}</button>
        {message && <div className={`notice ${messageType}`} role="status" aria-live="polite">{message}</div>}
      </form>
    </section>
    <footer><CheckCircle2 size={16}/> ULTIMATE CRAFT SMP © 2026</footer>
  </main>;
}