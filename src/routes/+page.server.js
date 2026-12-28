import { db } from '$lib/server/database.js';

export async function load({ locals }) {
  // Featured actors = the actors with the most bookings (see the bookings table)
  const [actors] = await db.execute(
    `SELECT u.username, u.name, u.avatar_url, ap.availability,
            TIMESTAMPDIFF(YEAR, ap.birth_date, CURDATE()) AS age,
            COUNT(b.id) AS booking_count
     FROM users u
     JOIN actor_profiles ap ON ap.user_id = u.id
     LEFT JOIN bookings b ON b.actor_id = u.id
     WHERE u.role = 'actor' AND u.blocked = 0
     GROUP BY u.id, u.username, u.name, u.avatar_url, ap.availability, ap.birth_date
     ORDER BY booking_count DESC, u.name ASC
     LIMIT 8`
  );

  // ===== "New to HD Studios" box =====
  // welcome = 'actor' | 'maker' | 'guest', or null = don't show the box
  let welcome = null;
  const user = locals.user;

  if (user?.role === 'actor') {
    // empty = no photos/videos AND no credits
    const [[row]] = await db.execute(
      `SELECT (SELECT COUNT(*) FROM media WHERE user_id = ?)
            + (SELECT COUNT(*) FROM credits WHERE actor_id = ?) AS total`,
      [user.id, user.id]
    );
    if (Number(row.total) === 0) welcome = 'actor';
  } else if (user?.role === 'director' || user?.role === 'producer') {
    // empty = no film posted yet
    const [[row]] = await db.execute(
      'SELECT COUNT(*) AS total FROM films WHERE producer_id = ?',
      [user.id]
    );
    if (Number(row.total) === 0) welcome = 'maker';
  } else if (user?.role === 'spectator') {
    // guests can't post, so: show it during their first 14 days
    const [[row]] = await db.execute(
      'SELECT created_at > NOW() - INTERVAL 14 DAY AS isNew FROM users WHERE id = ?',
      [user.id]
    );
    if (row?.isNew) welcome = 'guest';
  }

  return { actors, welcome };
}