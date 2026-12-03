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
        c.valuation_source <> 'FutbolX valuation'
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
end $$;
