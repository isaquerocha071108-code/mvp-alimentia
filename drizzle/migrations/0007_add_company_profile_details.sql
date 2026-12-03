ALTER TABLE public.profiles
 ADD COLUMN company_legal_name text NOT NULL DEFAULT '',
 ADD COLUMN company_cnpj text NOT NULL DEFAULT '',
 ADD COLUMN company_sector text NOT NULL DEFAULT '',
 ADD COLUMN company_phone text NOT NULL DEFAULT '',
 ADD COLUMN company_email text NOT NULL DEFAULT '',
 ADD COLUMN company_street text NOT NULL DEFAULT '',
 ADD COLUMN company_number text NOT NULL DEFAULT '',
 ADD COLUMN company_complement text NOT NULL DEFAULT '',
 ADD COLUMN company_neighborhood text NOT NULL DEFAULT '',
 ADD COLUMN company_city text NOT NULL DEFAULT '',
 ADD COLUMN company_state text NOT NULL DEFAULT '';