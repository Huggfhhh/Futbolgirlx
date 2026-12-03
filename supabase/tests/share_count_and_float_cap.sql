begin;

do $$
begin
  if exists (select 1 from public.clubs where float_shares <> 10000000) then
    raise exception 'FAIL: a club does not have 10,000,000 shares';
  end if;
  if exists (
    select 1 from public.clubs
    where initial_price <> round(valuation_usd::numeric / 10000000, 6)
  ) then
    raise exception 'FAIL: initial price does not equal valuation / 10,000,000';
  end if;
end
$$;

select 'share count violations (expect 0)' as check,
       count(*) filter (where float_shares <> 10000000) as violations
from public.clubs;
select 'initial price violations (expect 0)' as check,
       count(*) filter (
         where initial_price <> round(valuation_usd::numeric / 10000000, 6)
       ) as violations
from public.clubs;

insert into auth.users (id, email) values
  ('50000000-0000-0000-0000-000000000001', 'share-count-trade@test.local'),
  ('50000000-0000-0000-0000-000000000002', 'share-count-cap@test.local');

select set_config('request.jwt.claim.sub', '50000000-0000-0000-0000-000000000001', true);
set local role authenticated;

do $$
declare
  v_base_anchor numeric;
  v_difference numeric;
begin
  select base_anchor_price into v_base_anchor
  from public.clubs where id = 'AIK';

  perform public.execute_trade('AIK', 'buy', 100);
  perform public.execute_trade('AIK', 'sell', 100);

  if (select shares_held from public.clubs where id = 'AIK') <> 0 then
    raise exception 'FAIL: buy then sell left shares held';
  end if;
  if (select anchor_price from public.clubs where id = 'AIK') <> v_base_anchor then
    raise exception 'FAIL: buy then sell did not restore the long-run level';
  end if;
  select difference into v_difference
  from public.wallet_reconciliation
  where user_id = '50000000-0000-0000-0000-000000000001';
  if v_difference <> 0 then
    raise exception 'FAIL: wallet reconciliation difference is %', v_difference;
  end if;
end
$$;

select set_config('request.jwt.claim.sub', '50000000-0000-0000-0000-000000000002', true);
reset role;
insert into public.holdings (user_id, club_id, qty, avg_cost)
values ('50000000-0000-0000-0000-000000000002', 'AIK', 10000000, 0.1);
set local role authenticated;

do $$
begin
  begin
    perform public.execute_trade('AIK', 'buy', 1);
    raise exception 'FAIL: buy past the float was allowed';
  exception when raise_exception then
    if sqlerrm <> 'not enough shares available' then
      raise;
    end if;
  end;
end
$$;

select 'reconciliation difference (expect 0)' as check, difference
from public.wallet_reconciliation
where user_id = '50000000-0000-0000-0000-000000000001';

rollback;
