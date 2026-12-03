CREATE OR REPLACE FUNCTION public.seed_presentation_data(p_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r public.food_lots; scale numeric; base_time timestamptz; n integer := 0;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_user) THEN RETURN; END IF;
 SELECT CASE WHEN account_type='business' THEN 5 ELSE 1 END INTO scale FROM public.profiles WHERE id=p_user;
 FOR r IN
  INSERT INTO public.food_lots(user_id,code,name,category,quantity,unit,expiry_date,location,unit_cost,created_at)
  SELECT p_user,v.code,v.name,v.category,v.qty*scale,v.unit,current_date+v.expiry,v.location,v.cost,now()-v.age*interval '1 day'
  FROM (VALUES
   ('DEMO2-01','Abobrinha italiana','Hortifruti',4::numeric,'kg',2,'Geladeira',5.8::numeric,40),
   ('DEMO2-02','Batata inglesa','Hortifruti',6,'kg',15,'Despensa',4.9,37),
   ('DEMO2-03','Maçã gala','Hortifruti',5,'kg',7,'Fruteira',8.5,34),
   ('DEMO2-04','Brócolis','Hortifruti',3,'kg',1,'Geladeira',12.0,31),
   ('DEMO2-05','Ovos','Proteínas',24,'un',12,'Geladeira',1.1,28),
   ('DEMO2-06','Lentilha','Grãos',4,'kg',90,'Despensa',14.0,25),
   ('DEMO2-07','Aveia em flocos','Grãos',3,'kg',60,'Despensa',9.0,22),
   ('DEMO2-08','Pão integral','Padaria',12,'un',0,'Armário',7.5,19),
   ('DEMO2-09','Suco de uva','Bebidas',6,'L',20,'Geladeira',11.9,16),
   ('DEMO2-10','Requeijão','Laticínios',6,'un',3,'Geladeira',8.9,13),
   ('DEMO2-11','Espinafre','Hortifruti',2,'kg',-1,'Geladeira',9.5,10),
   ('DEMO2-12','Grão-de-bico','Grãos',5,'kg',120,'Despensa',13.5,7)
  ) AS v(code,name,category,qty,unit,expiry,location,cost,age)
  WHERE NOT EXISTS(SELECT 1 FROM public.food_lots f WHERE f.user_id=p_user AND f.code=v.code)
  RETURNING *
 LOOP
  n := n+1;
  base_time := r.created_at;
  UPDATE public.movements SET created_at=base_time,reason='Entrada de demonstração',note='Carga de apresentação · DEMO2' WHERE lot_id=r.id AND kind='Entrada';
  UPDATE public.food_lots SET quantity=r.quantity*0.65 WHERE id=r.id;
  INSERT INTO public.movements(user_id,lot_id,lot_name,category,kind,quantity,unit,value,reason,note,created_at) VALUES
   (p_user,r.id,r.name,r.category,'Consumo',r.quantity*0.20,r.unit,r.quantity*0.20*r.unit_cost,'Preparo de refeições · demonstração','Carga de apresentação · DEMO2',base_time+interval '1 day'),
   (p_user,r.id,r.name,r.category,'Doação',r.quantity*0.10,r.unit,r.quantity*0.10*r.unit_cost,'Excedente destinado · demonstração','Carga de apresentação · DEMO2',base_time+interval '2 days'),
   (p_user,r.id,r.name,r.category,'Perda',r.quantity*0.05,r.unit,r.quantity*0.05*r.unit_cost,'Avaria registrada · demonstração','Carga de apresentação · DEMO2',base_time+interval '3 days');
 END LOOP;
 INSERT INTO public.institutions(user_id,name,city,accepts,notes)
 SELECT p_user,v.name,'São Paulo - SP',v.accepts,'Instituição fictícia para demonstração. Não é um parceiro verificado; não possui contato real.' FROM (VALUES
  ('Projeto Mesa Solidária · Demonstração','Grãos e alimentos não perecíveis'),
  ('Cozinha Comunitária do Bairro · Demonstração','Hortifruti e ingredientes para refeições'),
  ('Rede de Apoio às Famílias · Demonstração','Alimentos embalados e cereais'),
  ('Centro de Acolhimento Vida · Demonstração','Pães e alimentos não perecíveis')
 ) v(name,accepts) WHERE NOT EXISTS(SELECT 1 FROM public.institutions i WHERE i.user_id=p_user AND i.name=v.name);
 INSERT INTO public.donations(user_id,title,quantity,expiry_date,institution,notes,status,created_at)
 SELECT p_user,v.title,v.qty*scale,current_date+v.expiry,v.institution,'Exemplo fictício de apresentação. Nenhum contato, agendamento ou recebimento real foi confirmado.',v.status,now()-v.age*interval '1 day' FROM (VALUES
  ('Lentilha para cestas · Demonstração',2::numeric,30,'Projeto Mesa Solidária · Demonstração','Recebida',12),
  ('Legumes para refeições · Demonstração',3,4,'Cozinha Comunitária do Bairro · Demonstração','Retirada agendada',2),
  ('Aveia para famílias · Demonstração',1,60,'Rede de Apoio às Famílias · Demonstração','Aguardando contato',1),
  ('Grão-de-bico para cestas · Demonstração',2,90,'Projeto Mesa Solidária · Demonstração','Recebida',6),
  ('Pães integrais · Demonstração',4,1,'Centro de Acolhimento Vida · Demonstração','Retirada agendada',1),
  ('Batatas para cozinha · Demonstração',3,10,'Cozinha Comunitária do Bairro · Demonstração','Aguardando contato',0)
 ) v(title,qty,expiry,institution,status,age) WHERE NOT EXISTS(SELECT 1 FROM public.donations d WHERE d.user_id=p_user AND d.title=v.title);
 INSERT INTO public.saved_recipes(user_id,recipe_id) VALUES(p_user,'arroz-forno'),(p_user,'pizza-arroz'),(p_user,'torta-maca') ON CONFLICT DO NOTHING;
 INSERT INTO public.tax_settings(user_id,regime,recipient,uf,operating_profit,donation_value,checked_docs) VALUES(p_user,'Lucro Real','Não verificado','SP',90000,1200,'[]'::jsonb) ON CONFLICT DO NOTHING;
 INSERT INTO public.institution_contacts(user_id,institution,message)
 SELECT p_user,v.institution,'Rascunho de demonstração. Perguntar quais alimentos podem ser aceitos. Nenhuma mensagem foi enviada.' FROM (VALUES('Projeto Mesa Solidária · Demonstração'),('Cozinha Comunitária do Bairro · Demonstração')) v(institution)
 WHERE NOT EXISTS(SELECT 1 FROM public.institution_contacts c WHERE c.user_id=p_user AND c.institution=v.institution);
 INSERT INTO public.generated_recipes(user_id,request_key,recipes,created_at)
 SELECT p_user,'demo:presentation:v2','[
 {"name":"Refogado de abobrinha e lentilha","description":"Receita de demonstração para aproveitar legumes e grãos.","time":"30 min","servings":"4 porções","uses":["abobrinha italiana","lentilha"],"ingredients":[{"name":"Abobrinha italiana","quantity":"400 g","available":true},{"name":"Lentilha cozida","quantity":"2 xícaras","available":false},{"name":"Azeite","quantity":"1 colher de sopa","available":false}],"missing":["Azeite","Lentilha previamente cozida"],"steps":["Lave e corte a abobrinha com utensílios limpos.","Refogue a abobrinha com azeite até ficar macia.","Adicione a lentilha já cozida e aqueça completamente."],"tip":"Cozinhe a lentilha antes de iniciar o refogado.","safety":"Exemplo de demonstração, não gerado por IA. Use apenas alimentos dentro da validade e em boas condições."},
 {"name":"Omelete com brócolis","description":"Exemplo de refeição com ovos e legumes.","time":"20 min","servings":"2 porções","uses":["ovos","brócolis"],"ingredients":[{"name":"Ovos","quantity":"4 unidades","available":true},{"name":"Brócolis","quantity":"150 g","available":true},{"name":"Azeite","quantity":"1 colher de chá","available":false}],"missing":["Azeite"],"steps":["Lave e cozinhe o brócolis até ficar macio.","Bata os ovos e misture o brócolis picado.","Cozinhe em frigideira untada até os ovos ficarem completamente firmes."],"tip":"Não reutilize utensílios que tocaram ovos crus sem lavá-los.","safety":"Exemplo de demonstração, não gerado por IA. Cozinhe os ovos completamente; não utilize ingredientes vencidos."},
 {"name":"Maçã assada com aveia","description":"Exemplo de sobremesa simples para aproveitar frutas.","time":"25 min","servings":"4 porções","uses":["maçã gala","aveia em flocos"],"ingredients":[{"name":"Maçã gala","quantity":"4 unidades","available":true},{"name":"Aveia em flocos","quantity":"4 colheres de sopa","available":true},{"name":"Canela","quantity":"1 colher de chá","available":false}],"missing":["Canela"],"steps":["Lave as maçãs e retire o miolo.","Distribua aveia e canela sobre as maçãs.","Asse a 180 °C por cerca de 20 minutos, até ficarem macias."],"tip":"Sirva morna, sem necessidade de adicionar açúcar.","safety":"Exemplo de demonstração, não gerado por IA. Confira a validade e possíveis alergias; aveia pode conter glúten."}
 ]'::jsonb,now()-interval '60 days'
 WHERE NOT EXISTS(SELECT 1 FROM public.generated_recipes g WHERE g.user_id=p_user);
END $$;
REVOKE ALL ON FUNCTION public.seed_presentation_data(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.seed_presentation_data(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.seed_demo_data(p_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN PERFORM public.seed_presentation_data(p_user); END $$;
REVOKE ALL ON FUNCTION public.seed_demo_data(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.seed_demo_data(uuid) TO service_role;
DO $$ DECLARE r record; BEGIN FOR r IN SELECT id FROM public.profiles LOOP PERFORM public.seed_presentation_data(r.id); END LOOP; END $$;