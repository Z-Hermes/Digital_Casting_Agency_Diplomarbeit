// src/lib/server/scoring.js

// ---- 1. SEARCH RANKING ----
export function rankSearchResults(actors, query) {
	if (!query) return actors;
	const q = query.toLowerCase();

	return actors
		.map((actor) => {
			let score = 0;
			const name = (actor.name || '').toLowerCase();
			const bio = (actor.bio || '').toLowerCase();
			const city = (actor.city || '').toLowerCase();

			if (name === q) score += 100;
			else if (name.startsWith(q)) score += 50;
			else if (name.includes(q)) score += 20;
			if (bio.includes(q)) score += 10;
			if (city.includes(q)) score += 5;

			return { ...actor, searchScore: score };
		})
		.filter((a) => a.searchScore > 0)
		.sort((a, b) => b.searchScore - a.searchScore);
}

// ---- 2. COMPATIBILITY SCORE ----
export function calculateCompatibility(actor, job) {
	if (!job) return { score: 0, breakdown: [] };

	let score = 0;
	let maxScore = 0;
	const breakdown = [];

	const addResult = (label, points, maxPoints, detail) => {
		let status = 'match';
		if (points === 0) status = 'mismatch';
		else if (points < maxPoints) status = 'partial';
		breakdown.push({ label, status, detail });
	};

	// Gender (40)
	maxScore += 40;
	if (job.wanted_gender === 'any' || job.wanted_gender === actor.gender) {
		score += 40;
		addResult('Gender', 40, 40, job.wanted_gender === 'any' ? 'Open to any gender' : 'Matches required gender');
	} else {
		addResult('Gender', 0, 40, `Wanted ${job.wanted_gender}, actor is ${actor.gender}`);
	}

	// Age (30)
	maxScore += 30;
	if (job.wanted_age_min && job.wanted_age_max && actor.birth_date) {
		const age = getAge(actor.birth_date);
		if (age >= job.wanted_age_min && age <= job.wanted_age_max) {
			score += 30;
			addResult('Age', 30, 30, `${age} years old (fits ${job.wanted_age_min}-${job.wanted_age_max})`);
		} else {
			const minDist = Math.min(Math.abs(age - job.wanted_age_min), Math.abs(age - job.wanted_age_max));
			if (minDist <= 5) {
				score += 15;
				addResult('Age', 15, 30, `${age} years old (close to ${job.wanted_age_min}-${job.wanted_age_max})`);
			} else {
				addResult('Age', 0, 30, `${age} years old (outside ${job.wanted_age_min}-${job.wanted_age_max})`);
			}
		}
	} else {
		score += 30;
		addResult('Age', 30, 30, 'No specific age requirement');
	}

	// Location (30)
	maxScore += 30;
	if (job.city && actor.city) {
		if (job.city.toLowerCase() === actor.city.toLowerCase()) {
			score += 30;
			addResult('Location', 30, 30, `Both in ${job.city}`);
		} else {
			score += 10;
			addResult('Location', 10, 30, `Job in ${job.city}, actor in ${actor.city}`);
		}
	} else {
		score += 30;
		addResult('Location', 30, 30, 'No specific location requirement');
	}

	return { score: Math.round((score / maxScore) * 100), breakdown };
}

function getAge(birthDateStr) {
	const today = new Date();
	const birth = new Date(birthDateStr);
	let age = today.getFullYear() - birth.getFullYear();
	const m = today.getMonth() - birth.getMonth();
	if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
	return age;
}