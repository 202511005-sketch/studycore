const ALLOWED_ORIGIN = "https://202511005-sketch.github.io";
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? origin : "null", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (origin !== ALLOWED_ORIGIN) return reply({ error: "허용되지 않은 사이트야." }, 403, cors);
    if (request.method !== "POST") return reply({ error: "POST만 지원해." }, 405, cors);
    if (!env.OPENAI_API_KEY) return reply({ error: "서버 비밀 설정 OPENAI_API_KEY가 없어." }, 500, cors);
    try {
      const body = await request.json();
      const image = body.image;
      if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) return reply({ error: "JPG, PNG, WEBP 사진을 올려 줘." }, 400, cors);
      if (image.length > 10500000) return reply({ error: "사진 용량이 너무 커." }, 413, cors);
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-5.4-mini",
          store: false,
          input: [{ role: "user", content: [
            { type: "input_text", text: "Transcribe ONLY the English textbook passage visible in this photo. Preserve exact wording, spelling, punctuation, capitalization, sentence order, and paragraph breaks. Do not translate, summarize, correct, or guess. Ignore Korean instructions, page headers, question numbers, and answer choices unless clearly part of the passage. For unreadable words write [unclear]. Return only the transcription." },
            { type: "input_image", image_url: image, detail: "original" }
          ] }]
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) return reply({ error: result?.error?.message || "AI 요청이 실패했어." }, upstream.status, cors);
      const text = result.output_text || (result.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
      if (!text) return reply({ error: "AI가 텍스트를 반환하지 않았어." }, 502, cors);
      return reply({ text }, 200, cors);
    } catch (e) { return reply({ error: e.message || "요청 처리 실패" }, 400, cors); }
  }
};
function reply(data, status, headers = {}) { return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } }); }