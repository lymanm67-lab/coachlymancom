INSERT INTO public.workers (name, slug, description, icon, active) VALUES
('Research Analyst', 'research-analyst', 'Web-grounded research with live citations. Ask any question and get a sourced briefing you can act on.', 'search', true),
('Deep Thinker', 'deep-thinker', 'Long-form reasoning for hard tradeoffs, strategy calls, and decisions that deserve more than a quick answer.', 'brain', true),
('Agentic Tasker', 'agentic-tasker', 'Hand off a multi-step task and let an autonomous agent plan, browse, and execute the steps for you.', 'bot', true)
ON CONFLICT (slug) DO NOTHING;