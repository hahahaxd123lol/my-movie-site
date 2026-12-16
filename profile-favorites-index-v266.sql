-- Speed up the public profile watchlist query by matching each user's newest favorites
-- without sorting the entire per-user result set.
CREATE INDEX IF NOT EXISTS user_favorites_profile_order_v266_idx
ON public.user_favorites (user_id, created_at DESC);
