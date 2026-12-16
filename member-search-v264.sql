create or replace function public.search_public_members_v264(
  p_query text default '',
  p_page integer default 1,
  p_page_size integer default 30,
  p_sort text default 'recent'
)
returns table(user_id uuid, username text, display_name text, avatar_url text, bio text, created_at timestamptz, total_count bigint)
language sql stable security invoker
set search_path = ''
as $function$
  with params as (
    select
      lower(left(trim(replace(replace(replace(coalesce(p_query, ''), '%', ''), '_', ''), '*', '')), 30)) as q,
      greatest(1, coalesce(p_page, 1)) as page_number,
      least(30, greatest(1, coalesce(p_page_size, 30))) as page_size,
      case when lower(coalesce(p_sort, 'recent')) = 'az' then 'az' else 'recent' end as sort_mode
  ),
  matched as (
    select p.user_id,p.username,p.display_name,p.avatar_url,p.bio,p.created_at,
      count(*) over ()::bigint as total_count,
      case
        when lower(coalesce(p.username, '')) = params.q then 0
        when left(lower(coalesce(p.username, '')), length(params.q)) = params.q then 1
        when lower(coalesce(p.display_name, '')) = params.q then 2
        when left(lower(coalesce(p.display_name, '')), length(params.q)) = params.q then 3
        else 4 end as match_rank
    from public.profiles p cross join params
    where params.q = ''
       or position(params.q in lower(coalesce(p.username, ''))) > 0
       or position(params.q in lower(coalesce(p.display_name, ''))) > 0
  )
  select matched.user_id,matched.username,matched.display_name,matched.avatar_url,matched.bio,matched.created_at,matched.total_count
  from matched cross join params
  order by case when params.sort_mode = 'az' then lower(matched.username) end asc,
    case when params.sort_mode = 'recent' then matched.match_rank end asc,
    case when params.sort_mode = 'recent' then matched.created_at end desc nulls last,
    lower(matched.username) asc
  limit (select page_size from params)
  offset ((select page_number from params) - 1) * (select page_size from params);
$function$;
revoke all on function public.search_public_members_v264(text, integer, integer, text) from public;
grant execute on function public.search_public_members_v264(text, integer, integer, text) to anon, authenticated;
