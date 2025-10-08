import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Brain, ArrowLeft, TrendingUp, CheckCircle2, Lightbulb, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TestAttempt {
  id: string;
  overall_score: number | null;
  completed_at: string | null;
  ai_feedback: any;
  tests: {
    title: string;
    skill_category: string;
  };
}

const Results = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
    
    // Poll for results if not yet complete
    const interval = setInterval(() => {
      if (!attempt?.overall_score) {
        loadResults();
      } else {
        clearInterval(interval);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [attemptId]);

  const loadResults = async () => {
    try {
      const { data, error } = await supabase
        .from("test_attempts")
        .select("*, tests(title, skill_category)")
        .eq("id", attemptId)
        .single();

      if (error) throw error;

      setAttempt(data);
    } catch (error: any) {
      toast({
        title: "Error loading results",
        description: error.message,
        variant: "destructive",
      });
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Brain className="mx-auto h-12 w-12 animate-pulse text-primary" />
          <p className="mt-4 text-muted-foreground">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!attempt.overall_score) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <Card className="max-w-md border-2 shadow-xl">
          <CardContent className="py-12 text-center">
            <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Brain className="h-8 w-8 animate-pulse text-primary" />
            </div>
            <h2 className="mb-2 text-2xl font-bold">Analyzing Your Responses</h2>
            <p className="mb-6 text-muted-foreground">
              Our AI is generating your personalized feedback and scorecard. This usually takes 10-20 seconds.
            </p>
            <Progress value={66} className="h-2" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const feedback = attempt.ai_feedback || {};
  const scoreColor = attempt.overall_score >= 80 ? "text-secondary" : attempt.overall_score >= 60 ? "text-primary" : "text-accent";

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="container mx-auto max-w-4xl py-8">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        {/* Overall Score Card */}
        <Card className="mb-8 border-2 shadow-2xl">
          <CardHeader className="bg-gradient-to-br from-primary/10 via-accent/5 to-transparent pb-8">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="mb-2 text-3xl">{attempt.tests.title}</CardTitle>
                <CardDescription className="text-base">
                  Completed on {new Date(attempt.completed_at!).toLocaleDateString()}
                </CardDescription>
              </div>
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg">
                <Award className="h-8 w-8 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="mb-8 text-center">
              <p className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Overall Score
              </p>
              <p className={`text-7xl font-bold ${scoreColor}`}>{attempt.overall_score.toFixed(0)}%</p>
              <p className="mt-4 text-lg text-muted-foreground">{feedback.summary}</p>
            </div>

            {/* Competency Scores */}
            {feedback.competency_scores && (
              <div className="space-y-4 rounded-lg bg-muted/30 p-6">
                <h3 className="mb-4 font-semibold">Competency Breakdown</h3>
                {Object.entries(feedback.competency_scores).map(([skill, score]: [string, any]) => (
                  <div key={skill} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize font-medium">{skill.replace("_", " ")}</span>
                      <span className="font-semibold">{score}%</span>
                    </div>
                    <Progress value={score} className="h-2" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Strengths */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {feedback.strengths?.map((strength: string, idx: number) => (
                  <li key={idx} className="flex gap-3">
                    <div className="mt-0.5 flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-secondary" />
                    </div>
                    <p className="text-sm leading-relaxed">{strength}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <TrendingUp className="h-5 w-5 text-primary" />
                Growth Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {feedback.improvements?.map((improvement: string, idx: number) => (
                  <li key={idx} className="flex gap-3">
                    <div className="mt-0.5 flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <p className="text-sm leading-relaxed">{improvement}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <Card className="mt-6 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Lightbulb className="h-5 w-5 text-accent" />
              Personalized Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {feedback.recommendations?.map((rec: string, idx: number) => (
                <li key={idx} className="flex gap-3 rounded-lg bg-accent/5 p-4">
                  <div className="mt-0.5 flex-shrink-0">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                      {idx + 1}
                    </div>
                  </div>
                  <p className="leading-relaxed">{rec}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Button size="lg" variant="gradient" onClick={() => navigate("/dashboard")}>
            Take Another Assessment
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Results;
