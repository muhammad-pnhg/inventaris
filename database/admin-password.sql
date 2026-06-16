alter table app_users add column if not exists password_hash text;

update app_users
set password_hash = '$2b$10$gr0cLbs9rGRXaWYkUpyrsuNmb6Gnl5IpXpSUizmojnB5kX03FFYDO'
where username = 'admin' and password_hash is null;
