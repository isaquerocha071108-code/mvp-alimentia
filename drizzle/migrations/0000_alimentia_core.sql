CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  account_type text NOT NULL DEFAULT 'personal' CHECK (account_type IN ('personal','business')),
  org_name text NOT NULL DEFAULT '',
  critical_days int NOT NULL DEFAULT 2,
  warning_days int NOT NULL DEFAULT 7,
  monthly_goal int NOT NULL DEFAULT 25,
  email_notifications boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, account_type, org_name)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'display_name',''), NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email,''),'@',1)),
    CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'business' THEN 'business' ELSE 'personal' END,
    COALESCE(NEW.raw_user_meta_data->>'org_name','')
  ) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.food_lots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  code text NOT NULL DEFAULT '',
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Hortifruti',
  quantity numeric NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit text NOT NULL DEFAULT 'kg',
  expiry_date date NOT NULL,
  location text NOT NULL DEFAULT '',
  unit_cost numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.food_lots (user_id, expiry_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.food_lots TO authenticated;
GRANT ALL ON public.food_lots TO service_role;
ALTER TABLE public.food_lots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own lots" ON public.food_lots FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  lot_id uuid REFERENCES public.food_lots(id) ON DELETE SET NULL,
  lot_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  kind text NOT NULL CHECK (kind IN ('Entrada','Consumo','Perda','Ajuste','Doação')),
  quantity numeric NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT '',
  value numeric NOT NULL DEFAULT 0,
  reason text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.movements (user_id, created_at DESC);
GRANT SELECT, INSERT ON public.movements TO authenticated;
GRANT ALL ON public.movements TO service_role;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own movements select" ON public.movements FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own movements insert" ON public.movements FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE TABLE public.donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  quantity numeric NOT NULL DEFAULT 1,
  expiry_date date,
  institution text NOT NULL,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Aguardando contato' CHECK (status IN ('Aguardando contato','Retirada agendada','Recebida','Cancelada')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.donations TO authenticated;
GRANT ALL ON public.donations TO service_role;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own donations" ON public.donations FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.saved_recipes (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  recipe_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, recipe_id)
);
GRANT SELECT, INSERT, DELETE ON public.saved_recipes TO authenticated;
GRANT ALL ON public.saved_recipes TO service_role;
ALTER TABLE public.saved_recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saved" ON public.saved_recipes FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.institution_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  institution text NOT NULL,
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.institution_contacts TO authenticated;
GRANT ALL ON public.institution_contacts TO service_role;
ALTER TABLE public.institution_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own contacts select" ON public.institution_contacts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own contacts insert" ON public.institution_contacts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());