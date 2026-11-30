-- Shared tile colors for the Supabase backend.
-- Run this in the Supabase SQL editor, then set CONFIG.storage.backend = "supabase"
-- and fill in CONFIG.storage.supabase.url and anonKey in js/config.js.

create table if not exists public.tiles (
  tile       integer primary key check (tile >= 0 and tile < 11200),
  color      text not null check (color in (
               'blue', 'red', 'orange', 'green',
               'mediumBlue', 'mediumRed', 'yellow', 'mediumGreen',
               'black', 'grey', 'lightGrey')),
  updated_at timestamptz not null default now()
);

alter table public.tiles enable row level security;

create policy "Anyone can read tiles"
  on public.tiles for select
  to anon
  using (true);

create policy "Anyone can add a tile color"
  on public.tiles for insert
  to anon
  with check (true);

create policy "Anyone can change a tile color"
  on public.tiles for update
  to anon
  using (true)
  with check (true);

create or replace function public.touch_tile()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tiles_touch on public.tiles;
create trigger tiles_touch
  before update on public.tiles
  for each row execute function public.touch_tile();
