create table if not exists public.article_read_counts (
	article_slug text primary key
		check (
			char_length(article_slug) between 1 and 120
			and article_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
		),
	read_count bigint not null default 0 check (read_count >= 0),
	updated_at timestamptz not null default now()
);

alter table public.article_read_counts enable row level security;
revoke all on table public.article_read_counts from anon, authenticated;

create or replace function public.record_article_read(p_article_slug text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
	current_count bigint;
begin
	if p_article_slug is null
		or char_length(p_article_slug) > 120
		or p_article_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
		raise exception using
			errcode = '22023',
			message = 'Invalid article slug';
	end if;

	insert into public.article_read_counts as counts
		(article_slug, read_count, updated_at)
	values
		(p_article_slug, 1, now())
	on conflict (article_slug) do update
		set read_count = counts.read_count + 1,
			updated_at = excluded.updated_at
	returning read_count into current_count;

	return current_count;
end;
$$;

create or replace function public.get_article_read_count(p_article_slug text)
returns bigint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
	current_count bigint;
begin
	if p_article_slug is null
		or char_length(p_article_slug) > 120
		or p_article_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
		raise exception using
			errcode = '22023',
			message = 'Invalid article slug';
	end if;

	select read_count
	into current_count
	from public.article_read_counts
	where article_slug = p_article_slug;

	return coalesce(current_count, 0);
end;
$$;

revoke all on function public.record_article_read(text) from public;
revoke all on function public.get_article_read_count(text) from public;
grant execute on function public.record_article_read(text) to anon, authenticated;
grant execute on function public.get_article_read_count(text) to anon, authenticated;
