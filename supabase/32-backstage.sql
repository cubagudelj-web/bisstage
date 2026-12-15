-- BisStage: rubrika Backstage (članci).
-- Članke piše i objavljuje administrator. Neobjavljeni članci (skice) vidljivi su samo administratoru.
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

create table if not exists public.clanci (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.profili (id) on delete cascade,
  naslov text not null check (char_length(naslov) between 5 and 140),
  sazetak text check (sazetak is null or char_length(sazetak) <= 300),
  kategorija text not null default 'Savjeti' check (kategorija in ('Savjeti','Intervju','Oprema','Scena','Edukacija','Vijesti')),
  tekst text not null check (char_length(tekst) between 1 and 40000),
  slika text check (slika is null or char_length(slika) <= 300),
  slike text[] not null default '{}' check (cardinality(slike) <= 30),
  objavljeno boolean not null default false,
  objavljeno_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists clanci_objavljeno_idx on public.clanci (objavljeno, objavljeno_at desc);

-- Datum objave postavlja se sam pri prvoj objavi; updated_at pri svakoj izmjeni.
create or replace function public.clanci_datumi() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.objavljeno and new.objavljeno_at is null then new.objavljeno_at := now(); end if;
  return new;
end $$;
drop trigger if exists datumi on public.clanci;
create trigger datumi before insert or update on public.clanci for each row execute function public.clanci_datumi();

alter table public.clanci enable row level security;
drop policy if exists "svi čitaju objavljene" on public.clanci;
drop policy if exists "admin piše" on public.clanci;
drop policy if exists "admin mijenja" on public.clanci;
drop policy if exists "admin briše" on public.clanci;
create policy "svi čitaju objavljene" on public.clanci for select using (objavljeno or public.je_admin());
create policy "admin piše" on public.clanci for insert to authenticated with check (public.je_admin() and autor = (select auth.uid()));
create policy "admin mijenja" on public.clanci for update to authenticated using (public.je_admin()) with check (public.je_admin());
create policy "admin briše" on public.clanci for delete to authenticated using (public.je_admin());

revoke all on public.clanci from anon, authenticated;
grant select on public.clanci to anon, authenticated;
grant insert (id, naslov, sazetak, kategorija, tekst, slika, slike, objavljeno) on public.clanci to authenticated;
grant update (naslov, sazetak, kategorija, tekst, slika, slike, objavljeno) on public.clanci to authenticated;
grant delete on public.clanci to authenticated;

-- Prijave mogu biti i za članak.
alter table public.prijave drop constraint if exists prijave_vrsta_check;
alter table public.prijave add constraint prijave_vrsta_check
  check (vrsta in ('oglas','posao','tema','odgovor','oprema','recenzija','dogadaj','izvodac','mjesto','poruka','clanak'));
