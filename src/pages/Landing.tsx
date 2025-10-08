import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Brain, Target, TrendingUp, Users, CheckCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-image.jpg";

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background" />
        <div className="container relative mx-auto px-4 py-20 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <Sparkles className="h-4 w-4" />
                  AI-Powered Assessment
                </span>
              </div>
              <h1 className="text-5xl font-bold leading-tight tracking-tight lg:text-6xl">
                Transform Soft Skills into{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Measurable Insights
                </span>
              </h1>
              <p className="text-lg text-muted-foreground lg:text-xl">
                Assess, understand, and improve essential interpersonal abilities with interactive scenario-based
                tests and instant AI-generated feedback.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Button asChild size="lg" variant="gradient" className="group">
                  <Link to="/auth">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/auth">Sign In</Link>
                </Button>
              </div>
              <div className="flex items-center gap-8 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-secondary" />
                  <span className="text-sm font-medium">No credit card</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-secondary" />
                  <span className="text-sm font-medium">Instant results</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/20 to-accent/20 blur-2xl" />
              <img
                src={heroImage}
                alt="Soft skills assessment platform"
                className="relative rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold lg:text-5xl">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Excel
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              A comprehensive platform designed to measure and develop the skills that matter most
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="group relative overflow-hidden border-2 p-6 transition-all hover:border-primary hover:shadow-xl">
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-primary/10 blur-2xl transition-all group-hover:bg-primary/20" />
              <div className="relative space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Brain className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Scenario-Based Tests</h3>
                <p className="text-muted-foreground">
                  Interactive real-world scenarios that measure practical soft skills application
                </p>
              </div>
            </Card>

            <Card className="group relative overflow-hidden border-2 p-6 transition-all hover:border-secondary hover:shadow-xl">
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-secondary/10 blur-2xl transition-all group-hover:bg-secondary/20" />
              <div className="relative space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">AI-Powered Feedback</h3>
                <p className="text-muted-foreground">
                  Instant, personalized insights generated by advanced AI to guide your improvement
                </p>
              </div>
            </Card>

            <Card className="group relative overflow-hidden border-2 p-6 transition-all hover:border-accent hover:shadow-xl">
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-accent/10 blur-2xl transition-all group-hover:bg-accent/20" />
              <div className="relative space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Target className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Skills Scorecard</h3>
                <p className="text-muted-foreground">
                  Visual dashboard displaying your strengths and areas for development across all skills
                </p>
              </div>
            </Card>

            <Card className="group relative overflow-hidden border-2 p-6 transition-all hover:border-primary hover:shadow-xl">
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-primary/10 blur-2xl transition-all group-hover:bg-primary/20" />
              <div className="relative space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Progress Tracking</h3>
                <p className="text-muted-foreground">
                  Monitor your growth over time with detailed analytics and improvement recommendations
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="bg-muted/30 py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold lg:text-5xl">Skills We Assess</h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Comprehensive evaluation across the most critical soft skills for professional success
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Communication", icon: Users, color: "from-primary to-primary/80" },
              { name: "Teamwork", icon: Users, color: "from-secondary to-secondary/80" },
              { name: "Adaptability", icon: TrendingUp, color: "from-accent to-accent/80" },
              { name: "Critical Thinking", icon: Brain, color: "from-primary to-accent" },
              { name: "Leadership", icon: Target, color: "from-secondary to-primary" },
              { name: "Problem Solving", icon: Sparkles, color: "from-accent to-secondary" },
            ].map((skill) => (
              <Card
                key={skill.name}
                className="group relative overflow-hidden border-2 p-6 transition-all hover:scale-105 hover:shadow-xl"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${skill.color} opacity-5 transition-opacity group-hover:opacity-10`} />
                <div className="relative flex items-center gap-4">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${skill.color} text-white shadow-lg`}>
                    <skill.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold">{skill.name}</h3>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary via-accent to-secondary p-12 text-center text-white shadow-2xl lg:p-20">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30" />
            <div className="relative space-y-6">
              <h2 className="text-4xl font-bold lg:text-5xl">Ready to Unlock Your Potential?</h2>
              <p className="mx-auto max-w-2xl text-lg opacity-90">
                Join thousands of professionals improving their soft skills with data-driven insights
              </p>
              <Button asChild size="lg" variant="outline" className="bg-white text-primary hover:bg-white/90">
                <Link to="/auth">Start Your Free Assessment</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 SkillsInsight. Transforming soft skills assessment.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
