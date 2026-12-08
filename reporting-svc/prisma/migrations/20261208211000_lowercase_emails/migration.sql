UPDATE "User" AS u
SET email = lower(trim(u.email))
WHERE u.email <> lower(trim(u.email))
  AND NOT EXISTS (
    SELECT 1 FROM "User" AS o
    WHERE o.id <> u.id AND o.email = lower(trim(u.email))
  );
