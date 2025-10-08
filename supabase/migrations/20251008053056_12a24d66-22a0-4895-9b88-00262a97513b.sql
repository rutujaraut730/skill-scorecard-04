-- Create enum for skill categories
CREATE TYPE skill_category AS ENUM ('communication', 'teamwork', 'adaptability', 'critical_thinking', 'leadership', 'problem_solving');

-- Create enum for user roles
CREATE TYPE user_role AS ENUM ('user', 'admin', 'teacher', 'recruiter');

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create tests table
CREATE TABLE tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  skill_category skill_category NOT NULL,
  duration_minutes INTEGER DEFAULT 15,
  created_at TIMESTAMPTZ DEFAULT now(),
  is_active BOOLEAN DEFAULT true
);

-- Create scenarios table
CREATE TABLE scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
  scenario_text TEXT NOT NULL,
  scenario_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create test_attempts table
CREATE TABLE test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  overall_score DECIMAL(5,2),
  ai_feedback JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create responses table
CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID REFERENCES test_attempts(id) ON DELETE CASCADE,
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  response_type TEXT DEFAULT 'text',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create skill_scores table
CREATE TABLE skill_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID REFERENCES test_attempts(id) ON DELETE CASCADE,
  skill_category skill_category NOT NULL,
  score DECIMAL(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_scores ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'recruiter'))
);

-- Tests policies (public read, admin write)
CREATE POLICY "Anyone can view active tests" ON tests FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage tests" ON tests FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher'))
);

-- Scenarios policies
CREATE POLICY "Anyone can view scenarios for active tests" ON scenarios FOR SELECT USING (
  EXISTS (SELECT 1 FROM tests WHERE id = scenarios.test_id AND is_active = true)
);
CREATE POLICY "Admins can manage scenarios" ON scenarios FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher'))
);

-- Test attempts policies
CREATE POLICY "Users can view own attempts" ON test_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own attempts" ON test_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own attempts" ON test_attempts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all attempts" ON test_attempts FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'recruiter'))
);

-- Responses policies
CREATE POLICY "Users can view own responses" ON responses FOR SELECT USING (
  EXISTS (SELECT 1 FROM test_attempts WHERE id = responses.attempt_id AND user_id = auth.uid())
);
CREATE POLICY "Users can create own responses" ON responses FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM test_attempts WHERE id = responses.attempt_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can view all responses" ON responses FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'recruiter'))
);

-- Skill scores policies
CREATE POLICY "Users can view own scores" ON skill_scores FOR SELECT USING (
  EXISTS (SELECT 1 FROM test_attempts WHERE id = skill_scores.attempt_id AND user_id = auth.uid())
);
CREATE POLICY "Users can create own scores" ON skill_scores FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM test_attempts WHERE id = skill_scores.attempt_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can view all scores" ON skill_scores FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'recruiter'))
);

-- Create trigger for profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert sample tests
INSERT INTO tests (title, description, skill_category, duration_minutes) VALUES
('Communication Essentials', 'Assess your ability to convey ideas clearly and listen actively', 'communication', 10),
('Team Collaboration', 'Evaluate your teamwork and cooperation skills', 'teamwork', 12),
('Adaptive Thinking', 'Measure your flexibility and adaptability in changing situations', 'adaptability', 10),
('Critical Analysis', 'Test your analytical and problem-solving abilities', 'critical_thinking', 15);

-- Insert sample scenarios for Communication test
INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'Your team member sends you an unclear email about a project deadline. How would you respond?', 1
FROM tests WHERE title = 'Communication Essentials';

INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'During a virtual meeting, you notice a colleague seems confused but isn''t speaking up. What do you do?', 2
FROM tests WHERE title = 'Communication Essentials';

INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'You need to explain a complex technical concept to a non-technical stakeholder. Describe your approach.', 3
FROM tests WHERE title = 'Communication Essentials';

-- Insert sample scenarios for Teamwork test
INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'Two team members have conflicting ideas about how to approach a project. How would you help resolve this?', 1
FROM tests WHERE title = 'Team Collaboration';

INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'A teammate is struggling with their workload and falling behind. What would you do?', 2
FROM tests WHERE title = 'Team Collaboration';

INSERT INTO scenarios (test_id, scenario_text, scenario_order)
SELECT id, 'Your team just received challenging feedback on a group project. How do you respond?', 3
FROM tests WHERE title = 'Team Collaboration';