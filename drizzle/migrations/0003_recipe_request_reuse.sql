ALTER TABLE public.generated_recipes ADD COLUMN request_key text NOT NULL DEFAULT '';
CREATE INDEX generated_recipes_request_lookup ON public.generated_recipes (user_id,request_key,created_at DESC);