CREATE OR REPLACE FUNCTION public.get_booking_busy_times(_business_id uuid, _employee_id uuid, _from timestamptz, _to timestamptz)
RETURNS TABLE(start_time timestamptz, end_time timestamptz, employee_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT b.start_time, b.end_time, b.employee_id FROM public.bookings b
  WHERE b.business_id = _business_id AND b.employee_id = _employee_id
  AND b.status NOT IN ('cancelled', 'no_show')
  AND b.start_time < _to AND b.end_time > _from
  AND _to > _from AND _to <= _from + interval '2 days'
  AND EXISTS (SELECT 1 FROM public.businesses biz WHERE biz.id = _business_id AND biz.status IN ('trial', 'active'))
  AND EXISTS (SELECT 1 FROM public.employees e WHERE e.id = _employee_id AND e.business_id = _business_id AND e.is_active);
$$;
REVOKE ALL ON FUNCTION public.get_booking_busy_times(uuid, uuid, timestamptz, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_booking_busy_times(uuid, uuid, timestamptz, timestamptz) TO anon, authenticated, service_role;