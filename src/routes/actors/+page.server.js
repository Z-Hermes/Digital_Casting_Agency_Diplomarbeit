import { db } from '$lib/server/database.js';
import { rankSearchResults } from '$lib/server/scoring.js';

export async function load({ url }) {
	const city = url.searchParams.get('city') ?? '';
	const gender = url.searchParams.get('gender') ?? '';
	const availability = url.searchParams.get('availability') ?? '';
	const search = url.searchParams.get('search') ?? '';

	let query = `
		SELECT u.id, u.username, u.name, u.avatar_url,
		       ap.city, ap.gender, ap.bio,
		       COALESCE(ap.availability, 'available') AS availability,
		       TIMESTAMPDIFF(YEAR, ap.birth_date, CURDATE()) AS age
		FROM users u
		LEFT JOIN actor_profiles ap ON ap.user_id = u.id
		WHERE u.role = 'actor' AND u.blocked = 0
	`;
	const params = [];

	if (city) { query += ' AND ap.city = ?'; params.push(city); }
	if (gender) { query += ' AND ap.gender = ?'; params.push(gender); }
	if (availability) { query += " AND COALESCE(ap.availability, 'available') = ?"; params.push(availability); }

	query += ' ORDER BY u.name ASC';

	const [actors] = await db.execute(query, params);

	// Algorithmic ranking for the free-text search (name > bio > city).
	const ranked = search ? rankSearchResults(actors, search) : actors;

	return { actors: ranked, filters: { city, gender, availability, search } };
}