BEGIN;

CREATE TABLE IF NOT EXISTS public.posejdon_web_memberships (
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id uuid NOT NULL REFERENCES public.projects(sync_id) ON DELETE CASCADE,
    monter_id uuid NOT NULL REFERENCES public.monters(sync_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, project_id),
    UNIQUE (project_id, monter_id)
);
ALTER TABLE public.posejdon_web_memberships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.posejdon_web_memberships FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.posejdon_web_memberships TO service_role;

CREATE OR REPLACE FUNCTION public.posejdon_web_actor_role(p_project_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
    SELECT m.role_level
    FROM public.posejdon_web_memberships w
    JOIN public.projects p ON p.sync_id = w.project_id AND p.deleted_at IS NULL
    JOIN public.monters m ON m.sync_id = w.monter_id AND m.project_sync_id = p.sync_id
    WHERE w.user_id = auth.uid() AND w.project_id = p_project_id
      AND m.deleted_at IS NULL AND (m.role_level IN (1, 4, 5, 6) OR m.role_level >= 7);
$$;
REVOKE ALL ON FUNCTION public.posejdon_web_actor_role(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.posejdon_web_projects()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
    SELECT COALESCE(jsonb_agg(jsonb_build_object('id', p.sync_id, 'name', p.project_name, 'role', m.role_level)
        ORDER BY p.project_name, p.sync_id), '[]'::jsonb)
    FROM public.posejdon_web_memberships w
    JOIN public.projects p ON p.sync_id = w.project_id AND p.deleted_at IS NULL
    JOIN public.monters m ON m.sync_id = w.monter_id AND m.project_sync_id = p.sync_id
    WHERE w.user_id = auth.uid() AND m.deleted_at IS NULL
      AND (m.role_level IN (1, 4, 5, 6) OR m.role_level >= 7);
$$;

CREATE OR REPLACE FUNCTION public.posejdon_web_project(p_project_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_role integer := public.posejdon_web_actor_role(p_project_id);
    v_locations jsonb;
    v_team jsonb;
BEGIN
    IF v_role IS NULL OR v_role < 4 THEN
        RAISE EXCEPTION 'No project access' USING ERRCODE = '42501';
    END IF;

    WITH apartments AS (
        SELECT a.sync_id, a.location_sync_id, a.number, a.is_completed,
            a.water_meters_count + a.heat_meters_count AS planned
        FROM public.apartments a
        JOIN public.locations l ON l.sync_id = a.location_sync_id
          AND l.project_sync_id = p_project_id AND l.deleted_at IS NULL
        WHERE a.project_sync_id = p_project_id AND a.deleted_at IS NULL
    ), device_counts AS (
        SELECT d.apartment_sync_id, count(*)::integer AS counted,
            count(*) FILTER (WHERE d.is_completed)::integer AS installed
        FROM public.apartment_devices d
        JOIN apartments a ON a.sync_id = d.apartment_sync_id
        WHERE d.project_sync_id = p_project_id AND d.deleted_at IS NULL
        GROUP BY d.apartment_sync_id
    ), apartment_lists AS (
        SELECT a.location_sync_id, jsonb_agg(jsonb_build_object(
            'id', a.sync_id, 'number', a.number, 'completed', a.is_completed,
            'installed', COALESCE(d.installed, 0), 'planned', greatest(a.planned, COALESCE(d.counted, 0))
        ) ORDER BY a.number, a.sync_id) AS items
        FROM apartments a LEFT JOIN device_counts d ON d.apartment_sync_id = a.sync_id
        GROUP BY a.location_sync_id
    )
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'id', l.sync_id, 'city', l.city, 'address', l.address,
        'apartments', COALESCE(a.items, '[]'::jsonb)
    ) ORDER BY l.city, l.address, l.sync_id), '[]'::jsonb) INTO v_locations
    FROM public.locations l LEFT JOIN apartment_lists a ON a.location_sync_id = l.sync_id
    WHERE l.project_sync_id = p_project_id AND l.deleted_at IS NULL;

    SELECT COALESCE(jsonb_agg(jsonb_build_object('id', m.sync_id, 'login', m.login, 'role', m.role_level)
        ORDER BY m.login, m.sync_id), '[]'::jsonb) INTO v_team
    FROM public.monters m WHERE m.project_sync_id = p_project_id AND m.deleted_at IS NULL
        AND (m.role_level IN (1, 4, 5, 6) OR m.role_level >= 7);

    RETURN jsonb_build_object('role', v_role, 'locations', v_locations, 'team', v_team);
END;
$$;

CREATE OR REPLACE FUNCTION public.posejdon_web_save_monter(
    p_project_id uuid, p_monter_id uuid, p_login text, p_role integer, p_remove boolean DEFAULT false
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_actor integer;
    v_role integer;
    v_login text := btrim(p_login);
    v_stamp bigint := (extract(epoch FROM clock_timestamp()) * 1000)::bigint;
BEGIN
    v_actor := public.posejdon_web_actor_role(p_project_id);
    IF v_actor IS NULL OR v_actor < 5 THEN
        RAISE EXCEPTION 'No project access' USING ERRCODE = '42501';
    END IF;
    PERFORM 1 FROM public.projects WHERE sync_id = p_project_id AND deleted_at IS NULL FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'No project access' USING ERRCODE = '42501'; END IF;

    v_actor := public.posejdon_web_actor_role(p_project_id);
    IF v_actor IS NULL OR v_actor < 5 THEN RAISE EXCEPTION 'No project access' USING ERRCODE = '42501'; END IF;

    IF p_monter_id IS NOT NULL THEN
        SELECT role_level INTO v_role FROM public.monters WHERE sync_id = p_monter_id AND project_sync_id = p_project_id
            AND deleted_at IS NULL FOR UPDATE;
        IF v_role IS NULL OR v_role >= v_actor OR v_role <= 0 THEN
            RAISE EXCEPTION 'Cannot edit this user' USING ERRCODE = '42501';
        END IF;
    END IF;

    IF p_remove IS TRUE THEN
        IF p_monter_id IS NULL THEN RAISE EXCEPTION 'Missing user' USING ERRCODE = '22023'; END IF;
        UPDATE public.monters SET deleted_at = v_stamp, updated_at = greatest(updated_at + 1, v_stamp)
            WHERE sync_id = p_monter_id AND project_sync_id = p_project_id;
        RETURN;
    END IF;

    IF v_login IS NULL OR char_length(v_login) NOT BETWEEN 1 AND 60 OR v_login ~ '[[:cntrl:]]'
       OR p_role IS NULL OR p_role >= v_actor OR (p_role NOT IN (1, 4, 5, 6) AND p_role < 7) THEN
        RAISE EXCEPTION 'Invalid login or role' USING ERRCODE = '22023';
    END IF;
    IF EXISTS (SELECT 1 FROM public.monters
        WHERE project_sync_id = p_project_id AND lower(login) = lower(v_login) AND sync_id IS DISTINCT FROM p_monter_id) THEN
        RAISE EXCEPTION 'Login already exists' USING ERRCODE = '23505';
    END IF;

    IF p_monter_id IS NULL THEN
        INSERT INTO public.monters(project_sync_id, login, role_level, created_at, updated_at)
        VALUES (p_project_id, v_login, p_role, v_stamp, v_stamp);
    ELSE
        UPDATE public.monters SET login = v_login, role_level = p_role, updated_at = greatest(updated_at + 1, v_stamp)
        WHERE sync_id = p_monter_id AND project_sync_id = p_project_id;
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.posejdon_web_projects(), public.posejdon_web_project(uuid),
    public.posejdon_web_save_monter(uuid,uuid,text,integer,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.posejdon_web_projects(), public.posejdon_web_project(uuid),
    public.posejdon_web_save_monter(uuid,uuid,text,integer,boolean) TO authenticated;

COMMIT;
