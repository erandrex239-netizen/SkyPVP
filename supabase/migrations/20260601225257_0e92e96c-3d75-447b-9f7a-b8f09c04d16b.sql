
-- Fix Data API grants for all public tables
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

GRANT SELECT ON public.user_roles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

GRANT SELECT ON public.news TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news TO authenticated;
GRANT ALL ON public.news TO service_role;

GRANT SELECT ON public.rules TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rules TO authenticated;
GRANT ALL ON public.rules TO service_role;

GRANT SELECT ON public.forum_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forum_categories TO authenticated;
GRANT ALL ON public.forum_categories TO service_role;

GRANT SELECT ON public.forum_threads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forum_threads TO authenticated;
GRANT ALL ON public.forum_threads TO service_role;

GRANT SELECT ON public.forum_replies TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forum_replies TO authenticated;
GRANT ALL ON public.forum_replies TO service_role;

-- Add image column to news
ALTER TABLE public.news ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Storage bucket for news images
INSERT INTO storage.buckets (id, name, public) VALUES ('news-images','news-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "news_images_public_read" ON storage.objects FOR SELECT
USING (bucket_id = 'news-images');

CREATE POLICY "news_images_staff_write" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'news-images' AND public.is_staff(auth.uid()));

CREATE POLICY "news_images_staff_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'news-images' AND public.is_staff(auth.uid()));

CREATE POLICY "news_images_staff_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'news-images' AND public.is_staff(auth.uid()));
