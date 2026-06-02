DROP POLICY IF EXISTS ft_select ON public.forum_threads;
CREATE POLICY ft_select_private ON public.forum_threads FOR SELECT TO authenticated
USING (auth.uid() = author_id OR is_staff(auth.uid()));

DROP POLICY IF EXISTS fr_select ON public.forum_replies;
CREATE POLICY fr_select_private ON public.forum_replies FOR SELECT TO authenticated
USING (is_staff(auth.uid()) OR EXISTS (
  SELECT 1 FROM public.forum_threads t WHERE t.id = thread_id AND t.author_id = auth.uid()
));

REVOKE SELECT ON public.forum_threads FROM anon;
REVOKE SELECT ON public.forum_replies FROM anon;