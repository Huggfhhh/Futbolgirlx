do $$
declare
  v_count int;
begin
  select count(*) into v_count
  from public.clubs
  where league_id = 'DAMALLSVENSKAN';
  if v_count <> 14 then
    raise exception 'Expected 14 Swedish market clubs, got %', v_count;
  end if;

  if exists (
    select 1
    from public.clubs c
    where c.league_id = 'DAMALLSVENSKAN'
      and (
        c.valuation_source <> 'Futfex valuation'
      or c.float_shares <> 10000000
      or c.initial_price <> round(c.valuation_usd::numeric / 10000000, 6)
        or not exists (select 1 from public.latest_prices lp where lp.club_id = c.id)
      )
  ) then
    raise exception 'Swedish club pricing, provenance, or seed prices are inconsistent';
  end if;

  select count(*) into v_count
  from public.clubs
  where league_id = 'DAMALLSVENSKAN'
    and final_rank is null
    and position_adj = 0;
  if v_count <> 2 then
    raise exception 'Expected two rankless promoted clubs with neutral adjustments, got %', v_count;
  end if;

  if (select float_shares from public.clubs where id = 'LA') <> 10000000 then
    raise exception 'NWSL share count must match its valuation / 10,000,000 starting price';
  end if;

  select count(*) into v_count from public.clubs;
  if v_count <> 44 then
    raise exception 'Expected 44 clubs across seeded leagues, got %', v_count;
  end if;
  if exists (select 1 from public.clubs where id !~ '^[A-Z0-9]{2,5}$') then
    raise exception 'A club ticker does not match the required format';
  end if;
  if exists (select id from public.clubs group by id having count(*) > 1) then
    raise exception 'Club tickers are not unique';
  end if;
  if exists (
    select 1 from pg_constraint
    where contype = 'f' and confrelid = 'public.clubs'::regclass and confupdtype <> 'c'
  ) then
    raise exception 'A club foreign key does not cascade ticker updates';
  end if;
  if exists (
    select 1 from public.clubs
    where valuation_source not in ('Forbes 2026', 'Futfex valuation')
  ) then
    raise exception 'A valuation source is not normalized';
  end if;

  if exists (
    select expected.id, expected.name
    from (values
      ('SOL', 'AIK Fotboll'),
      ('HIS', 'BK Häcken FF'),
      ('BRO', 'IF Brommapojkarna'),
      ('DJU', 'Djurgårdens IF'),
      ('ROS', 'FC Rosengård'),
      ('HAM', 'Hammarby Fotboll'),
      ('BRS', 'IF Elfsborg'),
      ('GOT', 'IFK Göteborg'),
      ('NOR', 'IFK Norrköping'),
      ('KRI', 'Kristianstads DFF'),
      ('MAL', 'Malmö FF'),
      ('PIT', 'Piteå IF DFF'),
      ('ESK', 'Eskilstuna United DFF'),
      ('VIT', 'Vittsjö GIK')
    ) as expected(id, name)
    left join public.clubs actual
      on actual.id = expected.id and actual.name = expected.name
    where actual.id is null
  ) then
    raise exception 'Swedish club tickers do not match the seeded roster';
  end if;
end $$;
