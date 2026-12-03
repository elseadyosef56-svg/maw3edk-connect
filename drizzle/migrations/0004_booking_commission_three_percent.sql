CREATE OR REPLACE FUNCTION public.deduct_booking_commission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  commission numeric;
  cur_balance numeric;
  new_balance numeric;
BEGIN
  IF NEW.status NOT IN ('confirmed', 'completed') OR NEW.price_snapshot IS NULL OR NEW.price_snapshot <= 0 THEN
    RETURN NEW;
  END IF;
  commission := round((NEW.price_snapshot * 0.03)::numeric, 2);
  SELECT balance INTO cur_balance FROM public.wallets WHERE business_id = NEW.business_id FOR UPDATE;
  IF cur_balance IS NULL THEN
    INSERT INTO public.wallets (business_id, balance) VALUES (NEW.business_id, 0);
    cur_balance := 0;
  END IF;
  IF cur_balance < commission THEN
    RAISE EXCEPTION 'رصيد المحفظة غير كافٍ لاستقبال هذا الحجز. يرجى شحن المحفظة.';
  END IF;
  new_balance := cur_balance - commission;
  UPDATE public.wallets SET balance = new_balance, updated_at = now() WHERE business_id = NEW.business_id;
  INSERT INTO public.wallet_transactions (business_id, type, amount, balance_after, reference, booking_id)
  VALUES (NEW.business_id, 'commission', -commission, new_balance, 'عمولة 3% على حجز', NEW.id);
  RETURN NEW;
END $function$;