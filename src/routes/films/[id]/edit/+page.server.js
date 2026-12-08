import { error, fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/database.js';
import { readFilmForm, toDateString } from '$lib/server/filmForm.js';
import { checkImage, saveImage, deleteImage } from '$lib/server/uploads.js';

// Only the person who owns the film (producer_id) or an admin may edit it.
async function loadEditableFilm(id, locals) {
	if (!locals.user) {
		redirect(303, '/login');
	}

	const [rows] = await db.execute('SELECT * FROM films WHERE id = ?', [id]);
	const film = rows[0];
	if (!film) {
		error(404, 'Film not found.');
	}

	const isOwner = film.producer_id === locals.user.id;
	if (!isOwner && locals.user.role !== 'admin') {
		error(403, 'You can only edit your own films.');
	}

	return film;
}

export async function load({ params, locals }) {
	const film = await loadEditableFilm(params.id, locals);

	return {
		film: {
			id: film.id,
			title: film.title,
			year: film.year,
			description: film.description,
			poster_url: film.poster_url,
			trailer_url: film.trailer_url,
			stage: film.stage,
			casting_deadline: toDateString(film.casting_deadline),
			wanted_gender: film.wanted_gender,
			wanted_age_min: film.wanted_age_min,
			wanted_age_max: film.wanted_age_max,
			city: film.city
		}
	};
}

export const actions = {
	default: async ({ request, params, locals }) => {
		const film = await loadEditableFilm(params.id, locals);

		const formData = await request.formData();
		const file = formData.get('poster');
		const remove = formData.get('removePoster') === 'yes';

		// If a new file was uploaded, save it and delete the old one
		if (file && typeof file !== 'string' && file.size > 0) {
			const problem = checkImage(file);
			if (problem) return fail(400, { error: problem, values: readFilmForm(formData).values });
			try {
				formData.set('poster_url', await saveImage(file));
			} catch {
				return fail(400, { error: 'This file is not a valid picture.' });
			}
			await deleteImage(film.poster_url); // safely ignores /media/... and https links
		} else if (remove) {
			formData.set('poster_url', '');
			await deleteImage(film.poster_url);
		}

		const result = readFilmForm(formData, {
			currentDeadline: toDateString(film.casting_deadline)
		});
		if (result.error) {
			return fail(400, { error: result.error, values: result.values });
		}
		const f = result.film;

		try {
			await db.execute(
				`UPDATE films
         SET title = ?, year = ?, description = ?, poster_url = ?, trailer_url = ?,
             stage = ?, casting_deadline = ?, wanted_gender = ?, wanted_age_min = ?,
             wanted_age_max = ?, city = ?
         WHERE id = ?`,
				[
					f.title, f.year, f.description, f.poster_url, f.trailer_url, f.stage, f.casting_deadline,
					f.wanted_gender, f.wanted_age_min, f.wanted_age_max, f.city, film.id
				]
			);
		} catch (err) {
			console.error(err);
			return fail(500, { error: 'The changes could not be saved. Try again.', values: result.values });
		}

		redirect(303, `/films/${film.id}`);
	}
};