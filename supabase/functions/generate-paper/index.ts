import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { syllabus, subjectName, numMCQ, numShort, numLong, difficulty, duration } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const totalMarks = (numMCQ || 0) * 2 + (numShort || 0) * 5 + (numLong || 0) * 10;

    const prompt = `Generate a university-level question paper with the following specifications:

Subject: ${subjectName}
Time Duration: ${duration}
Total Marks: ${totalMarks}
Difficulty Level: ${difficulty}

Syllabus/Topics:
${syllabus}

Paper Structure:
${numMCQ > 0 ? `- Section A: ${numMCQ} Multiple Choice Questions (2 marks each) — provide 4 options (a, b, c, d) for each` : ""}
${numShort > 0 ? `- Section B: ${numShort} Short Answer Questions (5 marks each)` : ""}
${numLong > 0 ? `- Section C: ${numLong} Long Answer Questions (10 marks each)` : ""}

Requirements:
- Include a proper header with subject name, time, and total marks
- Add general instructions at the top
- Number all questions sequentially within each section
- Questions must be directly relevant to the syllabus topics
- Ensure questions cover different topics from the syllabus
- Avoid repetition
- Maintain academic rigor appropriate for the difficulty level
- For MCQs, clearly mark options as (a), (b), (c), (d)
- Format the output as plain text, ready for printing`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are an expert academic question paper designer. You create well-structured, academically rigorous question papers. Output only the question paper text, no markdown formatting or code blocks.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI error:", response.status, text);
      throw new Error("AI generation failed");
    }

    const data = await response.json();
    const paper = data.choices?.[0]?.message?.content;

    if (!paper) throw new Error("No content returned from AI");

    return new Response(JSON.stringify({ paper }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-paper error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
