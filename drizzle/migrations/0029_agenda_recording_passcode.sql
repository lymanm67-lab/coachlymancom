ALTER TABLE public.ebn_agendas ADD COLUMN IF NOT EXISTS recording_passcode text;
UPDATE public.ebn_agendas SET recording_passcode = 'FQ9!!G=F' WHERE id = 'c111ef09-24d4-4629-a476-d4fc7e94b931';