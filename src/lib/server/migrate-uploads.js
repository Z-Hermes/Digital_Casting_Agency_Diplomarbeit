import { readdir, readFile, unlink } from 'fs/promises';
import path from 'path';
import mysql from 'mysql2/promise';


import { readFileSync } from 'fs';

// .env manuell laden
const envContent = readFileSync('.env', 'utf-8');
envContent.split('\n').forEach(line => {
	const [key, ...valueParts] = line.split('=');
	if (key && valueParts.length) {
		process.env[key.trim()] = valueParts.join('=').trim().replace(/^["']|["']$/g, '');
	}
});

// 1. Eigene, standalone Datenbank-Verbindung (braucht kein SvelteKit)
const db = mysql.createPool({
	host: 'htl-datenbank.com',
	user: 'donvat22',
	// eslint-disable-next-line no-useless-escape
	password: '1INSY\$data',
	database: process.env.DB_NAME,
	port: Number(process.env.DB_PORT) || 3306,
	waitForConnections: true,
	connectionLimit: 1, // Für ein Script reicht 1 Verbindung völlig
	queueLimit: 0
});

// DEBUG: Zeige alle DB-Variablen
console.log('🔍 DB_HOST:', process.env.DB_HOST);
console.log('🔍 DB_USER:', process.env.DB_USER);
console.log('🔍 DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'UNDEFINED');
console.log('🔍 DB_NAME:', process.env.DB_NAME);
console.log('🔍 DB_PORT:', process.env.DB_PORT);

const UPLOAD_DIR = path.resolve('uploads');

const MIME_MAP = {
	'.jpg':  'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png':  'image/png',
	'.webp': 'image/webp',
	'.mp4':  'video/mp4',
	'.mov':  'video/quicktime'
};

async function migrate() {
	console.log('📂 Lese uploads-Ordner:', UPLOAD_DIR);

	let files;
	try {
		files = await readdir(UPLOAD_DIR);
	} catch {
		console.log('⚠️  uploads-Ordner existiert nicht – nichts zu migrieren.');
		await db.end();
		return;
	}

	const imageFiles = files.filter((f) => {
		const ext = path.extname(f).toLowerCase();
		return MIME_MAP[ext] && f.match(/^[a-f0-9-]{36}\./);
	});

	console.log(`🖼️  ${imageFiles.length} Datei(en) gefunden`);

	let migrated = 0, skipped = 0, failed = 0;

	for (const fileName of imageFiles) {
		const ext = path.extname(fileName).toLowerCase();
		const id = path.basename(fileName, ext);
		const mime = MIME_MAP[ext];
		const filePath = path.join(UPLOAD_DIR, fileName);

		try {
			const [existing] = await db.execute('SELECT id FROM media_files WHERE id = ?', [id]);
			if (existing.length > 0) {
				console.log(`⏭️  ${fileName} – bereits in DB, übersprungen`);
				skipped++;
				continue;
			}

			const data = await readFile(filePath);
			await db.execute(
				'INSERT INTO media_files (id, data, mime) VALUES (?, ?, ?)',
				[id, data, mime]
			);
			console.log(`✅ ${fileName} → media_files`);
			migrated++;
		} catch (err) {
			console.error(`❌ ${fileName}: ${err.message}`);
			failed++;
		}
	}

	console.log(`\n📊 Migriert: ${migrated} | Übersprungen: ${skipped} | Fehler: ${failed}`);

	if (migrated > 0 && process.argv.includes('--delete')) {
		console.log('🗑️  Lösche alte Dateien...');
		for (const fileName of imageFiles) {
			try { await unlink(path.join(UPLOAD_DIR, fileName)); } catch {}
		}
		console.log('✅ Alte Dateien gelöscht');
	}

	await db.end();
}

migrate()
	.then(() => { console.log('🎉 Migration abgeschlossen'); process.exit(0); })
	.catch((err) => { console.error('💥 Fataler Fehler:', err); process.exit(1); });