-- BisStage: rubrika "Prostori i usluge" – prostori za probe, studiji, servisi, izrada instrumenata,
-- glazbene trgovine, najam opreme i glazbene škole.
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

create table if not exists public.mjesta (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.profili (id) on delete cascade,
  vrsta text not null check (vrsta in ('Prostor za probe','Studio za snimanje','Servis i popravak','Izrada instrumenata','Glazbena trgovina','Najam opreme','Glazbena škola')),
  naziv text not null check (char_length(naziv) between 2 and 90),
  adresa text not null check (char_length(adresa) between 3 and 120),
  grad text not null check (char_length(grad) between 1 and 60),
  drzava text not null check (drzava in ('Hrvatska','Slovenija','Bosna i Hercegovina','Srbija','Crna Gora','Sjeverna Makedonija')),
  opis text not null check (char_length(opis) between 10 and 2000),
  cijena text check (char_length(cijena) <= 80),
  radno_vrijeme text check (char_length(radno_vrijeme) <= 120),
  poveznica text check (poveznica is null or (poveznica ~ '^https?://[^\s<>"]+$' and char_length(poveznica) <= 300)),
  kontakt text check (kontakt is null or char_length(kontakt) between 3 and 120),
  slike text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.slike_mjesta_ok(p_autor uuid, p_slike text[]) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(bool_and(s ~ '^[0-9a-f-]{36}/mjesta/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$' and split_part(s, '/', 1) = p_autor::text), true) from unnest(p_slike) s
$$;
alter table public.mjesta drop constraint if exists mjesta_slike_check;
alter table public.mjesta add constraint mjesta_slike_check check (cardinality(slike) <= 4 and public.slike_mjesta_ok(autor, slike));
create index if not exists mjesta_autor_idx on public.mjesta (autor);
create index if not exists mjesta_grad_idx on public.mjesta (drzava, grad);

alter table public.mjesta enable row level security;
drop policy if exists "svi čitaju" on public.mjesta;
drop policy if exists "prijavljeni objavljuju svoje" on public.mjesta;
drop policy if exists "autor ili admin mijenja" on public.mjesta;
drop policy if exists "autor ili admin briše" on public.mjesta;
create policy "svi čitaju" on public.mjesta for select using (true);
create policy "prijavljeni objavljuju svoje" on public.mjesta for insert to authenticated with check (autor = (select auth.uid()));
create policy "autor ili admin mijenja" on public.mjesta for update to authenticated
  using (autor = (select auth.uid()) or public.je_admin()) with check (autor = (select auth.uid()) or public.je_admin());
create policy "autor ili admin briše" on public.mjesta for delete to authenticated using (autor = (select auth.uid()) or public.je_admin());

-- Kontakt mjesta je javan (to su poslovni podaci, kao na posjetnici).
revoke all on public.mjesta from anon, authenticated;
grant select on public.mjesta to anon, authenticated;
grant delete on public.mjesta to authenticated;
grant insert (id, vrsta, naziv, adresa, grad, drzava, opis, cijena, radno_vrijeme, poveznica, kontakt, slike) on public.mjesta to authenticated;
grant update (vrsta, naziv, adresa, grad, drzava, opis, cijena, radno_vrijeme, poveznica, kontakt, slike, updated_at) on public.mjesta to authenticated;

-- Ograničenje objava kao u ostalim dijelovima stranice (novi korisnici 3 dnevno, ostali 10).
drop trigger if exists ogranicenje on public.mjesta;
create trigger ogranicenje before insert on public.mjesta for each row execute function public.ogranicenje_objava('3', '10');

-- Mjesta se mogu i prijaviti kao neprimjerena.
alter table public.prijave drop constraint if exists prijave_vrsta_check;
alter table public.prijave add constraint prijave_vrsta_check
  check (vrsta in ('oglas','posao','tema','odgovor','oprema','recenzija','dogadaj','izvodac','mjesto'));
