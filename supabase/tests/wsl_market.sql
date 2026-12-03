do $$
declare
  v_count int;
begin
  select count(*) into v_count
  from public.clubs
  where league_id = 'WSL';
  if v_count <> 14 then
    raise exception 'Expected 14 WSL market clubs, got %', v_count;
  end if;

  if (select club_count from public.leagues where id = 'WSL') <> 14 then
    raise exception 'WSL league club_count must be 14';
  end if;

  if exists (
    select 1
    from public.clubs c
    where c.league_id = 'WSL'
      and (
        c.id !~ '^[A-Z0-9]{2,5}$'
        or c.float_shares <> 10000000
        or c.initial_price <> round(c.valuation_usd::numeric / 10000000, 6)
        or c.anchor_price <> c.base_anchor_price
        or not exists (select 1 from public.latest_prices lp where lp.club_id = c.id)
      )
  ) then
    raise exception 'WSL ticker, pricing, anchor or seed tick is inconsistent';
  end if;

  select count(*) into v_count
  from public.clubs c
  where c.league_id = 'WSL'
    and exists (
      select 1 from public.price_ticks t
      where t.club_id = c.id
        and t.source = 'seed'
        and t.price = c.initial_price
    );
  if v_count <> 14 then
    raise exception 'Expected each WSL club to have a seed tick at the new initial price, got %', v_count;
  end if;

  if exists (
    select 1
    from public.clubs c
    where c.league_id = 'WSL'
      and (
        c.final_rank is null
        or c.position_adj <> round((0.06::numeric * (13 - (c.final_rank - 1) * 2)) / 13, 5)
        or c.data->>'points' is null
        or c.data->>'valuationMethod' is null
      )
  ) then
    raise exception 'WSL standings or valuation provenance is missing';
  end if;

  if (select valuation_usd from public.clubs where id = 'FUL') <> 256000000 then
    raise exception 'FUL valuation must preserve the supplied published valuation';
  end if;

  if (select valuation_usd from public.clubs where id = 'HOL') <> 137856000 then
    raise exception 'HOL valuation must match the supplied revenue-derived estimate';
  end if;
end $$;
