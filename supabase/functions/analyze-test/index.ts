import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { attemptId } = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch attempt with test details
    const { data: attempt, error: attemptError } = await supabase
      .from("test_attempts")
      .select("*, tests(*)")
      .eq("id", attemptId)
      .single();

    if (attemptError) throw attemptError;

    // Fetch all responses
    const { data: responses, error: responsesError } = await supabase
      .from("responses")
      .select("*, scenarios(*)")
      .eq("attempt_id", attemptId)
      .order("created_at");

    if (responsesError) throw responsesError;

    // Build context for AI
    const testContext = `Test: ${attempt.tests.title}
Skill Category: ${attempt.tests.skill_category}
Description: ${attempt.tests.description}

Scenarios and Responses:
${responses.map((r, i) => `
Scenario ${i + 1}: ${r.scenarios.scenario_text}
User Response: ${r.response_text}
`).join("\n")}`;

    // Call Lovable AI for analysis
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an expert soft skills assessor. Analyze user responses to scenario-based questions and provide:
1. An overall score (0-100) for the skill being tested
2. Specific feedback on strengths and areas for improvement
3. Actionable recommendations
4. Sub-scores for related competencies

Be constructive, specific, and encouraging. Focus on behavioral indicators and practical examples.`
          },
          {
            role: "user",
            content: `Analyze these test responses and provide a comprehensive assessment:\n\n${testContext}\n\nProvide your analysis in this JSON format:
{
  "overall_score": number (0-100),
  "summary": "Brief overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area 1", "area 2"],
  "recommendations": ["recommendation 1", "recommendation 2"],
  "competency_scores": {
    "clarity": number (0-100),
    "empathy": number (0-100),
    "problem_solving": number (0-100),
    "strategic_thinking": number (0-100)
  }
}`
          }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", aiResponse.status, errorText);
      throw new Error(`AI analysis failed: ${errorText}`);
    }

    const aiData = await aiResponse.json();
    const analysisText = aiData.choices[0].message.content;
    
    // Parse JSON from AI response
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse AI response");
    }
    
    const analysis = JSON.parse(jsonMatch[0]);

    // Update test attempt with scores and feedback
    const { error: updateError } = await supabase
      .from("test_attempts")
      .update({
        overall_score: analysis.overall_score,
        ai_feedback: analysis,
      })
      .eq("id", attemptId);

    if (updateError) throw updateError;

    // Store individual skill scores
    const skillCategory = attempt.tests.skill_category;
    const { error: scoreError } = await supabase.from("skill_scores").insert({
      attempt_id: attemptId,
      skill_category: skillCategory,
      score: analysis.overall_score,
      feedback: analysis.summary,
    });

    if (scoreError) throw scoreError;

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in analyze-test function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
