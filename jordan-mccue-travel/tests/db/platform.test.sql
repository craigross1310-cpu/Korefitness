insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into public.admin_users (user_id) values ('00000000-0000-0000-0000-000000000001');

-- ---- A visitor can submit, but can read nothing back
set role anon;
select public.submit_holiday_enquiry(tests.enquiry('a@example.com')) \g /dev/null
select public.submit_contact_message(tests.enquiry('a@example.com', '{"topic":"Hi","message":"A long enough message"}')) \g /dev/null
select public.submit_transfer_booking(tests.booking('a@example.com', 5, '10:00')) \g /dev/null
select tests.refuses('select * from public.customers', 'permission denied');
select tests.refuses('select * from public.holiday_enquiries', 'permission denied');
select tests.refuses('select * from public.transfer_bookings', 'permission denied');
select tests.refuses('select * from public.reservations', 'permission denied');
select tests.refuses('insert into public.customers (email, full_name, phone) values (''x@example.com'',''xx'',''07700900000'')', 'permission denied');
select tests.refuses('select public.customer_for(''{}'')', 'permission denied');
select tests.refuses('select public.hold_booking(gen_random_uuid())', 'permission denied');
select tests.refuses('select public.set_booking_status(gen_random_uuid(), ''confirmed'')', 'permission denied');
select tests.refuses('select public.block_time(current_date, 0, 60, '''')', 'permission denied');

-- ---- Bad input is refused
select tests.refuses($$select public.submit_holiday_enquiry(tests.enquiry('b@example.com', '{"consent":false}'))$$, 'consent_required');
select tests.refuses($$select public.submit_holiday_enquiry(tests.enquiry('b@example.com', '{"budget":"lots"}'))$$, 'check constraint');
select tests.refuses($$select public.submit_holiday_enquiry(tests.enquiry('not-an-email'))$$, 'invalid_email');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 8, '10:00', '{"passengers":9}'))$$, 'too_many_passengers');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 0, '00:00'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 8, '03:00'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 8, '10:07'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 400, '10:00'))$$, 'slot_taken');

-- ---- No double bookings: overlap refused, back-to-back allowed
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 5, '10:00'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 5, '12:00'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('b@example.com', 5, '08:00'))$$, 'slot_taken');
select public.submit_transfer_booking(tests.booking('b@example.com', 5, '12:30')) \g /dev/null

-- ---- A return transfer holds both legs, or neither
select public.submit_transfer_booking(tests.booking('c@example.com', 10, '09:00',
  jsonb_build_object('journey_type', 'return_transfer', 'return_date', current_date + 12, 'return_time', '18:00'))) \g /dev/null
select tests.refuses($$select public.submit_transfer_booking(tests.booking('d@example.com', 12, '18:30'))$$, 'slot_taken');
select tests.refuses($$select public.submit_transfer_booking(tests.booking('d@example.com', 11, '09:00',
  jsonb_build_object('journey_type', 'return_transfer', 'return_date', current_date + 12, 'return_time', '18:00')))$$, 'slot_taken');
select public.submit_transfer_booking(tests.booking('d@example.com', 11, '09:00')) \g /dev/null

-- ---- Chauffeur hire holds hours plus turnaround, across midnight too
select public.submit_transfer_booking(tests.booking('e@example.com', 15, '21:00', '{"journey_type":"chauffeur","hours":8}')) \g /dev/null
select tests.refuses($$select public.submit_transfer_booking(tests.booking('f@example.com', 16, '05:00'))$$, 'slot_taken');
do $$ begin
  assert (select to_minutes from public.vehicle_busy() where from_minutes = 1260) = 1260 + 510, 'busy window crosses midnight';
end $$;

-- ---- One address can't flood the inbox
do $$ begin
  for i in 1..6 loop perform public.submit_holiday_enquiry(tests.enquiry('flood@example.com')); end loop;
end $$;
select tests.refuses($$select public.submit_holiday_enquiry(tests.enquiry('flood@example.com'))$$, 'too_many_requests');

-- ---- A signed-in person who isn't an admin sees and changes nothing
set role authenticated;
set request.uid = '00000000-0000-0000-0000-000000000002';
do $$ begin
  assert (select count(*) from public.customers) = 0, 'non-admin sees no customers';
  assert (select count(*) from public.holiday_enquiries) = 0, 'non-admin sees no enquiries';
  assert (select count(*) from public.transfer_bookings) = 0, 'non-admin sees no bookings';
end $$;
select tests.refuses($$insert into public.admin_users (user_id) values ('00000000-0000-0000-0000-000000000002')$$, 'permission denied');
select tests.refuses('select public.block_time(current_date + 20, 0, 60, '''')', 'not_allowed');
select tests.refuses('select public.set_booking_status(gen_random_uuid(), ''confirmed'')', 'not_allowed');

-- ---- The owner can run the business
set request.uid = '00000000-0000-0000-0000-000000000001';
do $$
declare
  v_id uuid; v_enquiry uuid;
begin
  assert (select count(*) from public.holiday_enquiries) > 0, 'admin sees enquiries';
  select id into v_enquiry from public.holiday_enquiries limit 1;
  update public.holiday_enquiries set status = 'contacted' where id = v_enquiry;
  insert into public.internal_notes (enquiry_id, body) values (v_enquiry, 'Called');
  assert (select author_id from public.internal_notes limit 1) = auth.uid(), 'notes record their author';

  -- declining frees the time; reopening fails if someone else has it
  select b.id into v_id from public.transfer_bookings b join public.customers c on c.id = b.customer_id
    where c.email = 'a@example.com';
  perform public.set_booking_status(v_id, 'declined');
  perform public.submit_transfer_booking(tests.booking('g@example.com', 5, '10:00'));
  perform tests.refuses(format('select public.set_booking_status(%L, ''requested'')', v_id), 'slot_taken');
  perform tests.refuses(format('select public.set_booking_status(%L, ''completed'')', v_id), 'invalid_status_change');

  -- blocking a day, then opening part of it
  perform public.block_time(current_date + 20, 0, 1440, 'Day off');
  perform tests.refuses($q$select public.submit_transfer_booking(tests.booking('h@example.com', 20, '10:00'))$q$, 'slot_taken');
  perform public.clear_time(current_date + 20, 600, 780);
  assert (select count(*) from public.availability_blocks where on_date = current_date + 20) = 2, 'block is split in two';
  perform public.submit_transfer_booking(tests.booking('h@example.com', 20, '10:00'));

  -- closing a weekday stops bookings on it
  update public.availability_hours set is_open = false where weekday = extract(isodow from current_date + 25) - 1;
  assert found, 'admin can change hours';
  perform tests.refuses($q$select public.submit_transfer_booking(tests.booking('i@example.com', 25, '10:00'))$q$, 'slot_taken');
  update public.availability_hours set is_open = true where true;
end $$;
select tests.refuses('update public.holiday_enquiries set full_name = ''x''', 'permission denied');
reset role;
