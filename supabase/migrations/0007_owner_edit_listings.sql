-- ============ MIGRATION 0007: OWNER LISTING EDITS ============

-- 1. Allow approved contributors to update their own listings
drop policy if exists "listings owner update" on public.listings;
create policy "listings owner update" on public.listings for update to authenticated
  using (public.is_approved() and owner_id = auth.uid())
  with check (public.is_approved() and owner_id = auth.uid());

-- 2. Prevent non-admins from changing admin-controlled columns when editing
create or replace function public.protect_listing_admin_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.owner_id := old.owner_id;
    new.status := old.status;
    new.is_verified := old.is_verified;
    new.avg_rating := old.avg_rating;
    new.review_count := old.review_count;
  end if;
  return new;
end; $$;

drop trigger if exists listings_protect_admin_fields on public.listings;
create trigger listings_protect_admin_fields
  before update on public.listings
  for each row execute function public.protect_listing_admin_fields();
