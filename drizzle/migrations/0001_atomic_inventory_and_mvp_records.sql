CREATE TABLE public.institutions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), name text NOT NULL, city text NOT NULL DEFAULT '', accepts text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.institutions TO authenticated;
GRANT ALL ON public.institutions TO service_role;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own institutions" ON public.institutions FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TABLE public.generated_recipes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), recipes jsonb NOT NULL DEFAULT '[]'::jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,DELETE ON public.generated_recipes TO authenticated;
GRANT ALL ON public.generated_recipes TO service_role;
ALTER TABLE public.generated_recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own generated select" ON public.generated_recipes FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE POLICY "own generated insert" ON public.generated_recipes FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid());
GRANT INSERT ON public.generated_recipes TO authenticated;
CREATE TABLE public.tax_settings (
 user_id uuid PRIMARY KEY DEFAULT auth.uid(), regime text NOT NULL DEFAULT 'Não informado', recipient text NOT NULL DEFAULT 'Não verificado', uf text NOT NULL DEFAULT 'SP', operating_profit numeric NOT NULL DEFAULT 0, donation_value numeric NOT NULL DEFAULT 0, checked_docs jsonb NOT NULL DEFAULT '[]'::jsonb
);
GRANT SELECT,INSERT,UPDATE ON public.tax_settings TO authenticated;
GRANT ALL ON public.tax_settings TO service_role;
ALTER TABLE public.tax_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tax settings" ON public.tax_settings FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE OR REPLACE FUNCTION public.record_food_movement(p_lot_id uuid,p_kind text,p_quantity numeric,p_reason text,p_note text) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE l public.food_lots;
BEGIN
 SELECT * INTO l FROM public.food_lots WHERE id=p_lot_id AND user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Alimento não encontrado'; END IF;
 IF p_quantity IS NULL OR p_quantity<=0 THEN RAISE EXCEPTION 'Informe uma quantidade maior que zero'; END IF;
 IF p_kind NOT IN ('Consumo','Perda','Ajuste','Doação') THEN RAISE EXCEPTION 'Tipo inválido'; END IF;
 IF p_quantity>l.quantity THEN RAISE EXCEPTION 'A quantidade não pode superar o saldo disponível'; END IF;
 UPDATE public.food_lots SET quantity=quantity-p_quantity WHERE id=l.id;
 INSERT INTO public.movements(user_id,lot_id,lot_name,category,kind,quantity,unit,value,reason,note) VALUES(auth.uid(),l.id,l.name,l.category,p_kind,p_quantity,l.unit,p_quantity*l.unit_cost,coalesce(p_reason,''),coalesce(p_note,''));
END $$;
REVOKE EXECUTE ON FUNCTION public.record_food_movement(uuid,text,numeric,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.record_food_movement(uuid,text,numeric,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.log_food_intake() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 INSERT INTO public.movements(user_id,lot_id,lot_name,category,kind,quantity,unit,value,reason) VALUES(NEW.user_id,NEW.id,NEW.name,NEW.category,'Entrada',NEW.quantity,NEW.unit,NEW.quantity*NEW.unit_cost,'Cadastro');
 RETURN NEW;
END $$;
CREATE TRIGGER log_food_intake AFTER INSERT ON public.food_lots FOR EACH ROW EXECUTE FUNCTION public.log_food_intake();
ALTER TABLE public.food_lots ADD CONSTRAINT nonnegative_cost CHECK(unit_cost>=0);
ALTER TABLE public.profiles ADD CONSTRAINT alert_windows CHECK(critical_days>=0 AND warning_days>critical_days AND monthly_goal>0);
ALTER TABLE public.donations ADD CONSTRAINT donation_positive CHECK(quantity>0);
CREATE OR REPLACE FUNCTION public.validate_donation_expiry() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.expiry_date IS NOT NULL AND NEW.expiry_date<CURRENT_DATE THEN RAISE EXCEPTION 'Não é permitido doar alimentos vencidos'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_donation_expiry BEFORE INSERT ON public.donations FOR EACH ROW EXECUTE FUNCTION public.validate_donation_expiry();