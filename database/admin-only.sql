update rooms
set person_in_charge = 'Administrator'
where person_in_charge = 'Petugas Inventaris';

update activity_logs
set user_name = 'Administrator', role = 'Admin'
where role <> 'Admin';

delete from app_users
where role <> 'Admin' or username <> 'admin';

update app_users
set role = 'Admin', status = 'Aktif'
where username = 'admin';
