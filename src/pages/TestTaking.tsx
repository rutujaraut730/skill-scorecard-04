import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Brain, Loader2, Send } from "lucide-react";

interface Scenario {
  id: string;
  scenario_text: string;
  scenario_order: number;
}

const TestTaking = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [response, setResponse] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testTitle, setTestTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTest();
  }, [attemptId]);

  const loadTest = async () => {
    try {
      const { data: attempt, error: attemptError } = await supabase
        .from("test_attempts")
        .select("*, tests(title, id)")
        .eq("id", attemptId)
        .single();

      if (attemptError) throw attemptError;

      setTestTitle(attempt.tests.title);

      const { data: scenariosData, error: scenariosError } = await supabase
        .from("scenarios")
        .select("*")
        .eq("test_id", attempt.tests.id)
        .order("scenario_order");

      if (scenariosError) throw scenariosError;

      setScenarios(scenariosData || []);
    } catch (error: any) {
      toast({
        title: "Error loading test",
        description: error.message,
        variant: "destructive",
      });
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitResponse = async () => {
    if (!response.trim()) {
      toast({
        title: "Response required",
        description: "Please provide a response before continuing.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("responses").insert({
        attempt_id: attemptId,
        scenario_id: scenarios[currentIndex].id,
        response_text: response,
      });

      if (error) throw error;

      if (currentIndex < scenarios.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setResponse("");
      } else {
        await completeTest();
      }
    } catch (error: any) {
      toast({
        title: "Error submitting response",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const completeTest = async () => {
    try {
      const { error } = await supabase
        .from("test_attempts")
        .update({ completed_at: new Date().toISOString() })
        .eq("id", attemptId);

      if (error) throw error;

      // Trigger AI analysis via edge function
      const { error: functionError } = await supabase.functions.invoke("analyze-test", {
        body: { attemptId },
      });

      if (functionError) throw functionError;

      toast({
        title: "Test completed!",
        description: "Your responses are being analyzed. Generating your scorecard...",
      });

      navigate(`/results/${attemptId}`);
    } catch (error: any) {
      toast({
        title: "Error completing test",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Brain className="mx-auto h-12 w-12 animate-pulse text-primary" />
          <p className="mt-4 text-muted-foreground">Loading test...</p>
        </div>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / scenarios.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="container mx-auto max-w-3xl py-8">
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold">{testTitle}</h1>
            <span className="text-sm text-muted-foreground">
              Question {currentIndex + 1} of {scenarios.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="border-2 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg">Scenario {currentIndex + 1}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg bg-muted/50 p-6">
              <p className="text-lg leading-relaxed">{scenarios[currentIndex]?.scenario_text}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Your Response</label>
              <Textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Type your response here... Be specific and thoughtful in your answer."
                className="min-h-[200px] resize-none"
                disabled={isSubmitting}
              />
            </div>

            <Button
              onClick={handleSubmitResponse}
              disabled={isSubmitting}
              className="w-full"
              size="lg"
              variant="gradient"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : currentIndex < scenarios.length - 1 ? (
                <>
                  Next Question
                  <Send className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Complete Test
                  <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestTaking;
