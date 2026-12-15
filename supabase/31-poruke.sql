-- BisStage: privatne poruke među korisnicima.
-- Razgovor je uvijek između dvoje ljudi; poruku može pratiti oglas, profil ili prostor na koji se odnosi.
-- Poruke vide samo sudionici razgovora. Administrator vidi samo poruke koje su mu prijavljene.
-- Obavijest e-poštom koristi istu tajnu "resend_api_key" iz Vaulta kao obavijesti foruma.
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

-- 1. Tablice
create table if not exists public.razgovori (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profili (id) on delete cascade,
  b uuid not null references public.profili (id) on delete cascade,
  zadnja timestamptz not null default now(),
  procitao_a timestamptz not null default 'epoch',
  procitao_b timestamptz not null default 'epoch',
  created_at timestamptz not null default now(),
  check (a < b),
  unique (a, b)
);
create index if not exists razgovori_b_idx on public.razgovori (b);

create table if not exists public.poruke (
  id uuid primary key default gen_random_uuid(),
  razgovor uuid not null references public.razgovori (id) on delete cascade,
  autor uuid not null references public.profili (id) on delete cascade,
  tekst text not null check (char_length(tekst) between 1 and 2000),
  kontekst_url text check (kontekst_url is null or kontekst_url ~ '^/(oglas|glazbenik|prostor|korisnik|posao)/[0-9a-f-]{36}$'),
  kontekst_naziv text check (kontekst_naziv is null or char_length(kontekst_naziv) between 1 and 120),
  created_at timestamptz not null default now()
);
create index if not exists poruke_razgovor_idx on public.poruke (razgovor, created_at);
create index if not exists poruke_autor_idx on public.poruke (autor, created_at desc);

create table if not exists public.blokade (
  korisnik uuid not null default auth.uid() references public.profili (id) on delete cascade,
  blokiran uuid not null references public.profili (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (korisnik, blokiran),
  check (korisnik <> blokiran)
);

-- Prijave mogu biti i za poruku.
alter table public.prijave drop constraint if exists prijave_vrsta_check;
alter table public.prijave add constraint prijave_vrsta_check
  check (vrsta in ('oglas','posao','tema','odgovor','oprema','recenzija','dogadaj','izvodac','mjesto','poruka'));

-- 2. Tko što vidi
alter table public.razgovori enable row level security;
alter table public.poruke enable row level security;
alter table public.blokade enable row level security;

-- Pomoćne provjere (security definer, da se pravila ne pozivaju međusobno u krug).
create or replace function public.u_razgovoru(p_razgovor uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.razgovori r where r.id = p_razgovor and auth.uid() in (r.a, r.b));
$$;
create or replace function public.prijavljen_razgovor(p_razgovor uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.je_admin() and exists (select 1 from public.poruke p join public.prijave r on r.vrsta = 'poruka' and r.objekt = p.id where p.razgovor = p_razgovor);
$$;
create or replace function public.prijavljena_poruka(p_poruka uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.je_admin() and exists (select 1 from public.prijave r where r.vrsta = 'poruka' and r.objekt = p_poruka);
$$;
revoke all on function public.u_razgovoru(uuid), public.prijavljen_razgovor(uuid), public.prijavljena_poruka(uuid) from public, anon;
grant execute on function public.u_razgovoru(uuid), public.prijavljen_razgovor(uuid), public.prijavljena_poruka(uuid) to authenticated;

drop policy if exists "sudionici čitaju" on public.razgovori;
create policy "sudionici čitaju" on public.razgovori for select to authenticated
  using ((select auth.uid()) in (a, b) or public.prijavljen_razgovor(id));

drop policy if exists "sudionici čitaju" on public.poruke;
create policy "sudionici čitaju" on public.poruke for select to authenticated
  using (public.u_razgovoru(razgovor) or public.prijavljena_poruka(id));

drop policy if exists "blokade: samo svoje" on public.blokade;
create policy "blokade: samo svoje" on public.blokade for all to authenticated
  using (korisnik = (select auth.uid())) with check (korisnik = (select auth.uid()));

-- Pisanje ide samo kroz funkcije ispod.
revoke all on public.razgovori, public.poruke, public.blokade from anon, authenticated;
grant select on public.razgovori, public.poruke to authenticated;
grant select, delete on public.blokade to authenticated;
grant insert (blokiran) on public.blokade to authenticated;

-- 3. Slanje poruke
create or replace function public.posalji_poruku(p_primatelj uuid, p_tekst text, p_url text default null, p_naziv text default null)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_ja uuid := auth.uid();
  v_a uuid; v_b uuid; v_id uuid;
begin
  if v_ja is null then raise exception 'Za ovo se prvo prijavi.' using errcode = '42501'; end if;
  if p_primatelj is null or p_primatelj = v_ja then raise exception 'Ne možeš poslati poruku samom sebi.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.profili where id = p_primatelj) then raise exception 'Ovaj korisnik više ne postoji.' using errcode = 'P0001'; end if;
  p_tekst := btrim(coalesce(p_tekst, ''));
  if char_length(p_tekst) = 0 then raise exception 'Napiši poruku.' using errcode = 'P0001'; end if;
  if char_length(p_tekst) > 2000 then raise exception 'Poruka može imati najviše 2000 znakova.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.blokade where korisnik = v_ja and blokiran = p_primatelj) then
    raise exception 'Blokirao si ovog korisnika. Odblokiraj ga ako mu želiš pisati.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.blokade where korisnik = p_primatelj and blokiran = v_ja) then
    raise exception 'Ovaj korisnik ne prima tvoje poruke.' using errcode = 'P0001';
  end if;

  v_a := least(v_ja, p_primatelj); v_b := greatest(v_ja, p_primatelj);
  select id into v_id from public.razgovori where a = v_a and b = v_b;

  if not public.je_admin() then
    if (select count(*) from public.poruke where autor = v_ja and created_at > now() - interval '1 hour') >= 40 then
      raise exception 'Poslao si puno poruka u kratko vrijeme. Pokušaj malo kasnije.' using errcode = 'P0001';
    end if;
    if v_id is null and (select count(*) from public.razgovori r
        where v_ja in (r.a, r.b) and r.created_at > now() - interval '1 day'
          and (select p.autor from public.poruke p where p.razgovor = r.id order by p.created_at limit 1) = v_ja) >= 15 then
      raise exception 'Danas si započeo puno novih razgovora. Pokušaj sutra.' using errcode = 'P0001';
    end if;
  end if;

  if v_id is null then
    insert into public.razgovori (a, b) values (v_a, v_b)
      on conflict (a, b) do update set zadnja = excluded.zadnja
      returning id into v_id;
  end if;

  insert into public.poruke (razgovor, autor, tekst, kontekst_url, kontekst_naziv)
    values (v_id, v_ja, p_tekst, nullif(p_url, ''), nullif(left(btrim(coalesce(p_naziv, '')), 120), ''));

  update public.razgovori set zadnja = now(),
    procitao_a = case when a = v_ja then now() else procitao_a end,
    procitao_b = case when b = v_ja then now() else procitao_b end
    where id = v_id;
  return v_id;
end $$;
revoke all on function public.posalji_poruku(uuid, text, text, text) from public, anon;
grant execute on function public.posalji_poruku(uuid, text, text, text) to authenticated;

-- 4. Označi razgovor pročitanim
create or replace function public.procitaj_razgovor(p_razgovor uuid) returns void
language sql security definer set search_path = '' as $$
  update public.razgovori set
    procitao_a = case when a = auth.uid() then now() else procitao_a end,
    procitao_b = case when b = auth.uid() then now() else procitao_b end
  where id = p_razgovor and auth.uid() in (a, b);
$$;
revoke all on function public.procitaj_razgovor(uuid) from public, anon;
grant execute on function public.procitaj_razgovor(uuid) to authenticated;

-- 5. Moji razgovori (s brojem nepročitanih i zadnjom porukom)
create or replace function public.moji_razgovori()
returns table (id uuid, drugi uuid, zadnja timestamptz, neprocitano int, zadnja_poruka text, zadnji_autor uuid)
language sql stable security definer set search_path = '' as $$
  select r.id,
    case when r.a = auth.uid() then r.b else r.a end,
    r.zadnja,
    (select count(*)::int from public.poruke p where p.razgovor = r.id and p.autor <> auth.uid()
       and p.created_at > case when r.a = auth.uid() then r.procitao_a else r.procitao_b end),
    l.tekst, l.autor
  from public.razgovori r
  left join lateral (select p.tekst, p.autor from public.poruke p where p.razgovor = r.id order by p.created_at desc limit 1) l on true
  where auth.uid() in (r.a, r.b)
  order by r.zadnja desc
  limit 200;
$$;
revoke all on function public.moji_razgovori() from public, anon;
grant execute on function public.moji_razgovori() to authenticated;

create or replace function public.broj_neprocitanih() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.poruke p join public.razgovori r on r.id = p.razgovor
  where auth.uid() in (r.a, r.b) and p.autor <> auth.uid()
    and p.created_at > case when r.a = auth.uid() then r.procitao_a else r.procitao_b end;
$$;
revoke all on function public.broj_neprocitanih() from public, anon;
grant execute on function public.broj_neprocitanih() to authenticated;

-- 6. Obavijest e-poštom primatelju (bez sadržaja poruke; najviše jedna po razgovoru u 30 minuta)
alter table public.postavke add column if not exists obavijesti_poruke boolean not null default true;
grant insert (obavijesti_poruke), update (obavijesti_poruke) on public.postavke to authenticated;

create table if not exists public.poruke_obavijesti_log (
  razgovor uuid not null references public.razgovori (id) on delete cascade,
  primatelj uuid not null references public.profili (id) on delete cascade,
  poslano_at timestamptz not null default now(),
  primary key (razgovor, primatelj)
);
alter table public.poruke_obavijesti_log enable row level security; -- bez pravila: nedostupno preko stranice
revoke all on public.poruke_obavijesti_log from anon, authenticated;

create or replace function public.obavijest_poruka() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_prim uuid; v_email text; v_ime text; v_key text; v_html text; v_o text := '';
begin
  select case when r.a = new.autor then r.b else r.a end into v_prim from public.razgovori r where r.id = new.razgovor;
  if v_prim is null then return new; end if;
  if exists (select 1 from public.postavke where id = v_prim and not obavijesti_poruke) then return new; end if;
  if exists (select 1 from public.poruke_obavijesti_log where razgovor = new.razgovor and primatelj = v_prim
             and poslano_at > now() - interval '30 minutes') then return new; end if;
  select email into v_email from auth.users where id = v_prim;
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if v_email is null or v_key is null then return new; end if;
  select ime into v_ime from public.profili where id = new.autor;
  if new.kontekst_naziv is not null then
    v_o := format(' u vezi s <strong>„%s”</strong>', public.html_esc(new.kontekst_naziv));
  end if;

  v_html := format(
    '<div style="font-family:Arial,sans-serif;max-width:560px">'
    '<p><strong>%s</strong> ti je poslao poruku na BisStageu%s.</p>'
    '<p><a href="https://bisstage.com/razgovor/%s" style="display:inline-block;background:#2a2fd6;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Pročitaj poruku</a></p>'
    '<p style="color:#666;font-size:12px">Zbog privatnosti sadržaj poruke ne šaljemo e-poštom. Ove obavijesti možeš isključiti u Moj račun na bisstage.com.</p></div>',
    public.html_esc(v_ime), v_o, new.razgovor);

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'BisStage <noreply@bisstage.com>',
      'to', jsonb_build_array(v_email),
      'subject', 'Nova poruka od ' || left(coalesce(v_ime, 'korisnika'), 60),
      'html', v_html));

  insert into public.poruke_obavijesti_log (razgovor, primatelj) values (new.razgovor, v_prim)
    on conflict (razgovor, primatelj) do update set poslano_at = now();
  return new;
exception when others then
  return new; -- obavijest nikad ne smije spriječiti slanje poruke
end $$;
revoke all on function public.obavijest_poruka() from public, anon, authenticated;
drop trigger if exists poruka_obavijest on public.poruke;
create trigger poruka_obavijest after insert on public.poruke
  for each row execute function public.obavijest_poruka();
