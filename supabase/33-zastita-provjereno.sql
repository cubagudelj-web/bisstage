-- BisStage: oznaku "provjereno" u Ocjenama opreme smije mijenjati samo administrator.
-- Autor modela i dalje smije promijeniti naziv i kategoriju svog modela, ali ga ne može sam označiti provjerenim.
-- Pokreni u Supabaseu: SQL Editor -> New query -> zalijepi -> Run. Smije se pokrenuti i više puta.

create or replace function public.oprema_provjereno_zastita() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.provjereno is distinct from old.provjereno and not public.je_admin() then
    new.provjereno := old.provjereno;
  end if;
  return new;
end $$;
revoke all on function public.oprema_provjereno_zastita() from public, anon, authenticated;

drop trigger if exists provjereno_zastita on public.oprema;
create trigger provjereno_zastita before update on public.oprema
  for each row execute function public.oprema_provjereno_zastita();
