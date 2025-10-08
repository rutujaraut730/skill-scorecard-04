import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, LogOut, TrendingUp, Award, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
}

interface Test {
  id: string;
  title: string;
  description: string;
  skill_category: string;
  duration_minutes: number;
}

interface TestAttempt {
  id: string;
  overall_score: number | null;
  completed_at: string | null;
  test_id: string;
  tests: { title: string };
}

const Dashboard = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        navigate("/auth");
      }
    });

    loadData();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }

      const [profileRes, testsRes, attemptsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", session.user.id).single(),
        supabase.from("tests").select("*").eq("is_active", true),
        supabase
          .from("test_attempts")
          .select("*, tests(title)")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (testsRes.data) setTests(testsRes.data);
      if (attemptsRes.data) setAttempts(attemptsRes.data);
    } catch (error: any) {
      toast({
        title: "Error loading data",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handleStartTest = async (testId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: attempt, error } = await supabase
        .from("test_attempts")
        .insert({ user_id: session.user.id, test_id: testId })
        .select()
        .single();

      if (error) throw error;

      navigate(`/test/${attempt.id}`);
    } catch (error: any) {
      toast({
        title: "Error starting test",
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
          <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const completedTests = attempts.filter((a) => a.completed_at).length;
  const avgScore = attempts.filter((a) => a.overall_score).reduce((sum, a) => sum + (a.overall_score || 0), 0) / (attempts.filter((a) => a.overall_score).length || 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SkillsInsight</h1>
              <p className="text-sm text-muted-foreground">Welcome, {profile?.full_name || "User"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {profile?.role !== "user" && (
              <Button variant="secondary" onClick={() => navigate("/admin")}>
                Admin Panel
              </Button>
            )}
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-5 w-5 text-primary" />
                Tests Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{completedTests}</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-5 w-5 text-secondary" />
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{avgScore.toFixed(1)}%</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-5 w-5 text-accent" />
                Available Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{tests.length}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Available Tests */}
          <div>
            <h2 className="mb-4 text-2xl font-bold">Available Assessments</h2>
            <div className="space-y-4">
              {tests.map((test) => (
                <Card key={test.id} className="group border-2 transition-all hover:border-primary hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{test.title}</CardTitle>
                    <CardDescription>{test.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {test.duration_minutes} min
                        </span>
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
                          {test.skill_category.replace("_", " ")}
                        </span>
                      </div>
                      <Button onClick={() => handleStartTest(test.id)} variant="gradient">
                        Start Test
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Recent Results */}
          <div>
            <h2 className="mb-4 text-2xl font-bold">Recent Results</h2>
            {attempts.length === 0 ? (
              <Card className="border-2">
                <CardContent className="py-12 text-center">
                  <Brain className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No tests completed yet. Start your first assessment!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {attempts.map((attempt) => (
                  <Card
                    key={attempt.id}
                    className="group cursor-pointer border-2 transition-all hover:border-secondary hover:shadow-lg"
                    onClick={() => navigate(`/results/${attempt.id}`)}
                  >
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{attempt.tests.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {attempt.completed_at
                              ? new Date(attempt.completed_at).toLocaleDateString()
                              : "In progress"}
                          </p>
                        </div>
                        {attempt.overall_score !== null && (
                          <div className="text-right">
                            <p className="text-2xl font-bold text-secondary">{attempt.overall_score.toFixed(0)}%</p>
                            <p className="text-xs text-muted-foreground">Score</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
