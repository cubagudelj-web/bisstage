-- BisStage: "Moja oprema" – popis opreme koju korisnik koristi ili je nekad imao,
-- provjera novih modela za administratora i spajanje duplikata.
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

-- 1. Moja oprema
create table if not exists public.moja_oprema (
  id uuid primary key default gen_random_uuid(),
  korisnik uuid not null default auth.uid() references public.profili (id) on delete cascade,
  oprema uuid not null references public.oprema (id) on delete cascade,
  status text not null default 'Koristim' check (status in ('Koristim','Imao sam')),
  created_at timestamptz not null default now(),
  unique (korisnik, oprema)
);
create index if not exists moja_oprema_oprema_idx on public.moja_oprema (oprema);

alter table public.moja_oprema enable row level security;
drop policy if exists "svi čitaju" on public.moja_oprema;
drop policy if exists "korisnik dodaje svoje" on public.moja_oprema;
drop policy if exists "korisnik mijenja svoje" on public.moja_oprema;
drop policy if exists "korisnik ili admin briše" on public.moja_oprema;
create policy "svi čitaju" on public.moja_oprema for select using (true);
create policy "korisnik dodaje svoje" on public.moja_oprema for insert to authenticated with check (korisnik = (select auth.uid()));
create policy "korisnik mijenja svoje" on public.moja_oprema for update to authenticated using (korisnik = (select auth.uid())) with check (korisnik = (select auth.uid()));
create policy "korisnik ili admin briše" on public.moja_oprema for delete to authenticated using (korisnik = (select auth.uid()) or public.je_admin());

revoke all on public.moja_oprema from anon, authenticated;
grant select on public.moja_oprema to anon;
grant select, delete on public.moja_oprema to authenticated;
grant insert (oprema, status) on public.moja_oprema to authenticated;
grant update (status) on public.moja_oprema to authenticated;

-- Najviše 150 komada po korisniku.
create or replace function public.moja_oprema_najvise() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.moja_oprema where korisnik = new.korisnik) >= 150 then
    raise exception 'Na popisu može biti najviše 150 komada opreme.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.moja_oprema_najvise() from public, anon, authenticated;
drop trigger if exists najvise on public.moja_oprema;
create trigger najvise before insert on public.moja_oprema for each row execute function public.moja_oprema_najvise();

-- 2. Provjera novih modela: administrator vidi što su korisnici dodali.
alter table public.oprema add column if not exists provjereno boolean not null default false;
-- Sva oprema koja već postoji smatra se provjerenom (samo pri prvom pokretanju).
do $$ begin
  if not exists (select 1 from public.oprema where provjereno) then
    update public.oprema set provjereno = true;
  end if;
end $$;
grant update (provjereno) on public.oprema to authenticated; -- smije samo administrator (pravilo "admin mijenja opremu")

-- Novi model koji doda administrator odmah je provjeren.
create or replace function public.oprema_provjereno() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.provjereno := public.je_admin();
  return new;
end $$;
revoke all on function public.oprema_provjereno() from public, anon, authenticated;
drop trigger if exists provjereno on public.oprema;
create trigger provjereno before insert on public.oprema for each row execute function public.oprema_provjereno();

-- Pregled opreme treba novi stupac, pa ga slažemo ispočetka (isto kao u koraku 4).
drop view if exists public.oprema_pregled;
create view public.oprema_pregled with (security_invoker = true) as
  select o.*,
    count(r.id)::int as broj_ocjena,
    round(avg(r.zvuk), 2) as zvuk,
    round(avg(r.izrada), 2) as izrada,
    round(avg(r.vrijednost), 2) as vrijednost,
    round((avg(r.zvuk) + avg(r.izrada) + avg(r.vrijednost)) / 3, 2) as prosjek
  from public.oprema o left join public.recenzije r on r.oprema = o.id
  group by o.id;
grant select on public.oprema_pregled to anon, authenticated;

-- 3. Spajanje duplikata (samo administrator): ocjene, moja oprema i oglasi prelaze na pravi model,
-- a duplikat se briše.
create or replace function public.spoji_opremu(p_stari uuid, p_novi uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.je_admin() then
    raise exception 'Samo administrator može spajati opremu.' using errcode = 'P0001';
  end if;
  if p_stari = p_novi then
    raise exception 'Odaberi drugi model.' using errcode = 'P0001';
  end if;
  update public.recenzije r set oprema = p_novi
    where r.oprema = p_stari and not exists (select 1 from public.recenzije x where x.oprema = p_novi and x.autor = r.autor);
  update public.moja_oprema m set oprema = p_novi
    where m.oprema = p_stari and not exists (select 1 from public.moja_oprema x where x.oprema = p_novi and x.korisnik = m.korisnik);
  update public.oglasi set oprema = p_novi where oprema = p_stari;
  update public.oprema set provjereno = true where id = p_novi;
  delete from public.oprema where id = p_stari;
end $$;
revoke all on function public.spoji_opremu(uuid, uuid) from public, anon;
grant execute on function public.spoji_opremu(uuid, uuid) to authenticated;
