CREATE OR REPLACE FUNCTION public.seed_demo_data(p_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE l1 uuid; l2 uuid; l3 uuid;
BEGIN
 IF EXISTS (SELECT 1 FROM public.food_lots WHERE user_id = p_user) THEN RETURN; END IF;
 INSERT INTO public.food_lots(user_id,code,name,category,quantity,unit,expiry_date,location,unit_cost) VALUES
 (p_user,'L-001','Tomate italiano','Hortifruti',12,'kg',current_date+1,'Câmara fria',6.5) RETURNING id INTO l1;
 INSERT INTO public.food_lots(user_id,code,name,category,quantity,unit,expiry_date,location,unit_cost) VALUES
 (p_user,'L-002','Leite integral','Laticínios',24,'L',current_date+3,'Geladeira 1',4.9) RETURNING id INTO l2;
 INSERT INTO public.food_lots(user_id,code,name,category,quantity,unit,expiry_date,location,unit_cost) VALUES
 (p_user,'L-003','Pão francês','Padaria',40,'un',current_date+1,'Balcão',0.8) RETURNING id INTO l3;
 INSERT INTO public.food_lots(user_id,code,name,category,quantity,unit,expiry_date,location,unit_cost) VALUES
 (p_user,'L-004','Arroz branco','Grãos',50,'kg',current_date+180,'Despensa',5.2),
 (p_user,'L-005','Feijão carioca','Grãos',30,'kg',current_date+150,'Despensa',8.4),
 (p_user,'L-006','Banana prata','Hortifruti',15,'kg',current_date+4,'Bancada',5.9),
 (p_user,'L-007','Frango em cubos','Carnes',10,'kg',current_date+2,'Freezer',18.9),
 (p_user,'L-008','Queijo muçarela','Laticínios',6,'kg',current_date+10,'Geladeira 2',39.9),
 (p_user,'L-009','Cenoura','Hortifruti',8,'kg',current_date+6,'Câmara fria',4.2),
 (p_user,'L-010','Iogurte natural','Laticínios',20,'un',current_date+5,'Geladeira 1',3.5);
 UPDATE public.movements SET created_at = now() - (random()*20 || ' days')::interval WHERE user_id = p_user;
 INSERT INTO public.movements(user_id,lot_id,lot_name,category,kind,quantity,unit,value,reason,created_at) VALUES
 (p_user,l1,'Tomate italiano','Hortifruti','Consumo',3,'kg',19.5,'Preparo de refeições',now()-interval '2 days'),
 (p_user,l2,'Leite integral','Laticínios','Doação',6,'L',29.4,'Doação semanal',now()-interval '4 days'),
 (p_user,l3,'Pão francês','Padaria','Perda',5,'un',4,'Vencido',now()-interval '1 day'),
 (p_user,l1,'Tomate italiano','Hortifruti','Doação',4,'kg',26,'Excedente',now()-interval '6 days');
 INSERT INTO public.institutions(user_id,name,city,accepts,email,phone,notes) VALUES
 (p_user,'Banco de Alimentos Comunitário','São Paulo - SP','Hortifruti, grãos, laticínios','contato@exemplo-banco.org','(11) 4000-1000','Exemplo de demonstração'),
 (p_user,'Casa de Acolhida Esperança','São Paulo - SP','Refeições, pães, grãos','acolhida@exemplo.org','(11) 4000-2000','Exemplo de demonstração');
 INSERT INTO public.donations(user_id,title,quantity,expiry_date,institution,notes,status,created_at) VALUES
 (p_user,'Leite integral 6 L',6,current_date+3,'Banco de Alimentos Comunitário','Retirada pela manhã','Retirada agendada',now()-interval '1 day'),
 (p_user,'Tomate italiano 4 kg',4,current_date+1,'Casa de Acolhida Esperança','','Aguardando contato',now());
END $$;
REVOKE EXECUTE ON FUNCTION public.seed_demo_data(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.handle_new_user_demo() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 BEGIN PERFORM public.seed_demo_data(NEW.id); EXCEPTION WHEN others THEN RAISE WARNING 'demo seed failed: %', SQLERRM; END;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_demo() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_profile_created_demo AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_demo();
DO $$ DECLARE r record; BEGIN FOR r IN SELECT id FROM public.profiles LOOP PERFORM public.seed_demo_data(r.id); END LOOP; END $$;