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
        or not exists (
          select 1 from public.price_ticks t
          where t.club_id = c.id and t.source = 'seed' and t.price = c.anchor_price
        )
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
        and t.price = c.anchor_price
    );
  if v_count <> 14 then
    raise exception 'Expected each WSL club to have a seed tick at the adjusted anchor price, got %', v_count;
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

  if (select valuation_usd from public.clubs where id = 'FUL') <> 500000000 then
    raise exception 'FUL valuation must match the owner-supplied valuation';
  end if;

  if (select valuation_usd from public.clubs where id = 'HOL') <> 480000000 then
    raise exception 'HOL valuation must match the owner-supplied valuation';
  end if;

  if exists (
    select expected.id
    from (values
      ('FUL', 500000000::bigint),
      ('HOL', 480000000::bigint),
      ('BRD', 450000000::bigint),
      ('LEI', 440000000::bigint),
      ('LEY', 340000000::bigint),
      ('SHL', 300000000::bigint),
      ('AST', 290000000::bigint),
      ('WAL', 270000000::bigint),
      ('DAG', 250000000::bigint),
      ('CRW', 240000000::bigint),
      ('BOR', 200000000::bigint),
      ('SUT', 190000000::bigint),
      ('BRM', 180000000::bigint),
      ('CHA', 170000000::bigint)
    ) as expected(id, valuation_usd)
    left join public.clubs c on c.id = expected.id
    where c.id is null
      or c.valuation_usd <> expected.valuation_usd
      or c.valuation_source <> 'Futfex valuation'
  ) then
    raise exception 'WSL owner valuations do not match the supplied inputs';
  end if;
end $$;
