import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'xav_racing',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool = null;

const SEED_ACHIEVEMENTS = [
  {
    slug: 'round-15',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 15',
    qualifying: 'P2',
    race_finish: 'P2',
    result_text: 'Qualifying: P2  /  Race Result: P2 (Podium)',
    location: 'Barcode Gokart',
    summary: 'Front-row qualifying performance converted into a composed P2 podium finish.',
    image_url: '/images/xav-06.jpg',
    alt_text: 'Xavier Dickinson carving through the apex during Barcode Gokart competition',
    sort_order: 1,
  },
  {
    slug: 'round-17',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 17',
    qualifying: 'P4',
    race_finish: 'P3',
    result_text: 'Qualifying: P4  /  Race Result: P3 (Podium)',
    location: 'Barcode Gokart',
    summary: 'Started fourth on the grid and climbed onto the podium through close pack battles.',
    image_url: '/images/xav-17.jpg',
    alt_text: 'Xavier Dickinson leading rival karts down the straight at ESWS Senior Round 17',
    sort_order: 2,
  },
  {
    slug: 'round-20',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 20',
    qualifying: 'P6',
    race_finish: 'P3',
    result_text: 'Qualifying: P6  /  Race Result: P3 (Podium, +3 gained)',
    location: 'Barcode Gokart',
    summary: 'Three overtakes from P6 on the grid to secure a third SWS Group B Senior podium.',
    image_url: '/images/xav-16.jpg',
    alt_text: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 19 and 20',
    sort_order: 3,
  },
];

const SEED_STATS = [
  { stat_key: 'sws_podiums', label: 'SWS Podiums', prefix: '', stat_value: 3, sort_order: 1 },
  { stat_key: 'best_qualifying', label: 'Best Qualifying', prefix: 'P', stat_value: 2, sort_order: 2 },
  { stat_key: 'best_race_finish', label: 'Best Race Finish', prefix: 'P', stat_value: 2, sort_order: 3 },
  { stat_key: 'race_wins', label: 'Race Wins', prefix: '', stat_value: 0, sort_order: 4 },
];

const SEED_GALLERY = [
  {
    slug: 'r15',
    caption: 'Round 15 - Barcode Gokart (Q P2 / R P2)',
    image_url: '/images/xav-06.jpg',
    alt_text: 'Xavier Dickinson carving through the corner during Barcode Gokart SWS competition',
    sort_order: 1,
  },
  {
    slug: 'r17',
    caption: 'Round 17 - Barcode Gokart (Q P4 / R P3)',
    image_url: '/images/xav-17.jpg',
    alt_text: 'Xavier Dickinson leading rival karts down the straight at ESWS Senior Round 17',
    sort_order: 2,
  },
  {
    slug: 'r20',
    caption: 'Round 20 - Barcode Gokart (Q P6 / R P3)',
    image_url: '/images/xav-16.jpg',
    alt_text: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 19 and 20',
    sort_order: 3,
  },
  {
    slug: 'r13',
    caption: 'ESWS Senior R13 - Night Circuit Traffic',
    image_url: '/images/xav-08.jpg',
    alt_text: 'Spectators gathered behind the barriers as Xavier Dickinson races during ESWS Senior Round 13',
    sort_order: 4,
  },
  {
    slug: 'paddock',
    caption: 'Paddock & Fellow Drivers - Barcode Gokart',
    image_url: '/images/xav-12.jpg',
    alt_text: 'Xavier Dickinson smiling arm in arm with two fellow karters after the race',
    sort_order: 5,
  },
];

export async function initDatabase() {
  const bootstrapConn = await mysql.createConnection({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
  });

  await bootstrapConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await bootstrapConn.end();

  pool = mysql.createPool(DB_CONFIG);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS achievements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(80) NOT NULL UNIQUE,
      badge VARCHAR(160) NOT NULL,
      title VARCHAR(100) NOT NULL,
      qualifying VARCHAR(32) NOT NULL DEFAULT '',
      race_finish VARCHAR(32) NOT NULL DEFAULT '',
      result_text VARCHAR(255) NOT NULL,
      location VARCHAR(120) NOT NULL DEFAULT 'Barcode Gokart',
      summary TEXT NOT NULL,
      image_url VARCHAR(500) NOT NULL,
      alt_text VARCHAR(255) NOT NULL DEFAULT '',
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS driver_stats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      stat_key VARCHAR(64) NOT NULL UNIQUE,
      label VARCHAR(80) NOT NULL,
      prefix VARCHAR(16) NOT NULL DEFAULT '',
      stat_value INT NOT NULL DEFAULT 0,
      sort_order INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS gallery_photos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(80) NOT NULL UNIQUE,
      caption VARCHAR(180) NOT NULL,
      image_url VARCHAR(500) NOT NULL,
      alt_text VARCHAR(255) NOT NULL DEFAULT '',
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [[{ cnt: achCount }]] = await pool.query('SELECT COUNT(*) AS cnt FROM achievements');
  if (achCount === 0) {
    for (const item of SEED_ACHIEVEMENTS) {
      await pool.query(
        `INSERT INTO achievements (slug, badge, title, qualifying, race_finish, result_text, location, summary, image_url, alt_text, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.slug,
          item.badge,
          item.title,
          item.qualifying,
          item.race_finish,
          item.result_text,
          item.location,
          item.summary,
          item.image_url,
          item.alt_text,
          item.sort_order,
        ]
      );
    }
  }

  const [[{ cnt: statCount }]] = await pool.query('SELECT COUNT(*) AS cnt FROM driver_stats');
  if (statCount === 0) {
    for (const item of SEED_STATS) {
      await pool.query(
        `INSERT INTO driver_stats (stat_key, label, prefix, stat_value, sort_order)
         VALUES (?, ?, ?, ?, ?)`,
        [item.stat_key, item.label, item.prefix, item.stat_value, item.sort_order]
      );
    }
  }

  const [[{ cnt: galCount }]] = await pool.query('SELECT COUNT(*) AS cnt FROM gallery_photos');
  if (galCount === 0) {
    for (const item of SEED_GALLERY) {
      await pool.query(
        `INSERT INTO gallery_photos (slug, caption, image_url, alt_text, sort_order)
         VALUES (?, ?, ?, ?, ?)`,
        [item.slug, item.caption, item.image_url, item.alt_text, item.sort_order]
      );
    }
  }

  return pool;
}

export function getPool() {
  if (!pool) {
    throw new Error('MySQL pool has not been initialized yet.');
  }
  return pool;
}

export async function getPublicContent() {
  const db = getPool();
  const [achievements] = await db.query(
    'SELECT id, slug, badge, title, qualifying, race_finish, result_text, location, summary, image_url, alt_text, sort_order FROM achievements ORDER BY sort_order ASC, id ASC'
  );
  const [stats] = await db.query(
    'SELECT id, stat_key, label, prefix, stat_value, sort_order FROM driver_stats ORDER BY sort_order ASC, id ASC'
  );
  const [gallery] = await db.query(
    'SELECT id, slug, caption, image_url, alt_text, sort_order FROM gallery_photos ORDER BY sort_order ASC, id ASC'
  );

  return {
    podiums: achievements.map((row) => ({
      id: row.id,
      slug: row.slug,
      badge: row.badge,
      title: row.title,
      qualifying: row.qualifying,
      raceFinish: row.race_finish,
      result: row.result_text,
      location: row.location,
      summary: row.summary,
      image: row.image_url,
      alt: row.alt_text || `${row.title} - ${row.location}`,
      sortOrder: row.sort_order,
    })),
    stats: stats.map((row) => ({
      id: row.id,
      key: row.stat_key,
      label: row.label,
      prefix: row.prefix,
      value: Number(row.stat_value),
      sortOrder: row.sort_order,
    })),
    galleryPhotos: gallery.map((row) => ({
      id: row.id,
      slug: row.slug,
      caption: row.caption,
      image: row.image_url,
      alt: row.alt_text || row.caption,
      sortOrder: row.sort_order,
    })),
  };
}
