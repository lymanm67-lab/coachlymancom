
INSERT INTO public.workers (slug, name, description, icon, active, template_json) VALUES
('funnel-architect', 'Funnel Architect', 'Build end-to-end funnel blueprints, VSL outlines, and offer stacks tuned to your audience.', 'layout-grid', true, '{}'::jsonb),
('brand-voice-editor', 'Brand Voice Editor', 'Rewrite any copy in your trademarked Coach Lyman voice with the right tone and discipline.', 'feather', true, '{}'::jsonb),
('seo-strategist', 'SEO Strategist', 'Live keyword research, SERP gaps, and content briefs grounded in real search data.', 'line-chart', true, '{}'::jsonb),
('data-insights', 'Data Insights Analyst', 'Paste CSV, metrics, or notes and get plain-language findings, trends, and recommended actions.', 'bar-chart-3', true, '{}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  active = true;
