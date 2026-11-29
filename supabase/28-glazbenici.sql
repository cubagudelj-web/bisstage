-- BisStage: imenik glazbenika, solo izvođača i bendova (rubrika "Glazbenici").
-- Svaki korisnik može imati nekoliko profila (npr. svoj i profil benda).
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

create table if not exists public.izvodaci (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.profili (id) on delete cascade,
  vrsta text not null check (vrsta in ('Glazbenik','Solo izvođač','Bend ili sastav')),
  naziv text not null check (char_length(naziv) between 2 and 80),
  instrumenti text[] not null default '{}' check (cardinality(instrumenti) <= 8),
  zanrovi text[] not null default '{}' check (cardinality(zanrovi) <= 6),
  dostupno text[] not null default '{}' check (cardinality(dostupno) <= 6),
  grad text not null check (char_length(grad) between 1 and 60),
  drzava text not null check (drzava in ('Hrvatska','Slovenija','Bosna i Hercegovina','Srbija','Crna Gora','Sjeverna Makedonija')),
  opis text not null check (char_length(opis) between 10 and 2000),
  cijena text check (char_length(cijena) <= 60),
  poveznica text check (poveznica is null or (poveznica ~ '^https?://[^\s<>"]+$' and char_length(poveznica) <= 300)),
  video text check (video is null or video ~ '^[A-Za-z0-9_-]{11}$'),
  slika text check (slika is null or (slika ~ '^[0-9a-f-]{36}/glazbenici/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$' and split_part(slika, '/', 1) = autor::text)),
  kontakt text check (kontakt is null or char_length(kontakt) between 3 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists izvodaci_autor_idx on public.izvodaci (autor);
create index if not exists izvodaci_created_idx on public.izvodaci (created_at desc);

alter table public.izvodaci enable row level security;
drop policy if exists "svi čitaju" on public.izvodaci;
drop policy if exists "prijavljeni objavljuju svoje" on public.izvodaci;
drop policy if exists "autor mijenja svoje" on public.izvodaci;
drop policy if exists "autor ili admin briše" on public.izvodaci;
create policy "svi čitaju" on public.izvodaci for select using (true);
create policy "prijavljeni objavljuju svoje" on public.izvodaci for insert to authenticated with check (autor = (select auth.uid()));
create policy "autor mijenja svoje" on public.izvodaci for update to authenticated using (autor = (select auth.uid())) with check (autor = (select auth.uid()));
create policy "autor ili admin briše" on public.izvodaci for delete to authenticated using (autor = (select auth.uid()) or public.je_admin());

-- Neprijavljeni vide sve osim kontakta (isto kao kod oglasa i poslova).
revoke all on public.izvodaci from anon, authenticated;
grant select (id, autor, vrsta, naziv, instrumenti, zanrovi, dostupno, grad, drzava, opis, cijena, poveznica, video, slika, created_at, updated_at) on public.izvodaci to anon;
grant select, delete on public.izvodaci to authenticated;
grant insert (id, vrsta, naziv, instrumenti, zanrovi, dostupno, grad, drzava, opis, cijena, poveznica, video, slika, kontakt) on public.izvodaci to authenticated;
grant update (vrsta, naziv, instrumenti, zanrovi, dostupno, grad, drzava, opis, cijena, poveznica, video, slika, kontakt, updated_at) on public.izvodaci to authenticated;

-- Najviše 5 profila po korisniku (administrator bez ograničenja).
create or replace function public.izvodaci_najvise() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.je_admin() then return new; end if;
  if (select count(*) from public.izvodaci where autor = new.autor) >= 5 then
    raise exception 'Možeš imati najviše 5 profila u imeniku glazbenika.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.izvodaci_najvise() from public, anon, authenticated;
drop trigger if exists najvise on public.izvodaci;
create trigger najvise before insert on public.izvodaci for each row execute function public.izvodaci_najvise();

-- Profili se mogu i prijaviti kao neprimjereni.
alter table public.prijave drop constraint if exists prijave_vrsta_check;
alter table public.prijave add constraint prijave_vrsta_check
  check (vrsta in ('oglas','posao','tema','odgovor','oprema','recenzija','dogadaj','izvodac'));
