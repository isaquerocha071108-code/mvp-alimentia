CREATE OR REPLACE FUNCTION public.validate_donation_expiry() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.status NOT IN ('Aguardando contato','Retirada agendada','Recebida','Cancelada') THEN RAISE EXCEPTION 'Estado de doação inválido'; END IF;
 IF NEW.expiry_date IS NOT NULL AND NEW.expiry_date < (now() AT TIME ZONE 'America/Sao_Paulo')::date AND NEW.status <> 'Cancelada' THEN
  IF TG_OP = 'INSERT' THEN RAISE EXCEPTION 'Não é permitido doar alimentos vencidos'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status OR NEW.expiry_date IS DISTINCT FROM OLD.expiry_date THEN RAISE EXCEPTION 'Não é permitido avançar doações de alimentos vencidos'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER validate_donation_expiry BEFORE INSERT OR UPDATE OF expiry_date,status ON public.donations FOR EACH ROW EXECUTE FUNCTION public.validate_donation_expiry();