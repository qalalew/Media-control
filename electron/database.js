const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

let db = null;
let dbFilePath = '';

async function initDatabase(storageDir) {
  const SQL = await initSqlJs();
  const dir = storageDir || path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  dbFilePath = path.join(dir, 'agape_media.sqlite');

  if (fs.existsSync(dbFilePath)) {
    try {
      const fileBuffer = fs.readFileSync(dbFilePath);
      db = new SQL.Database(fileBuffer);
    } catch (e) {
      console.warn("Could not read existing database, creating fresh one:", e);
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  runMigrations();
  seedInitialData();
  saveDatabase();
  return db;
}

function saveDatabase() {
  if (!db || !dbFilePath) return;
  try {
    const data = db.export();
    fs.writeFileSync(dbFilePath, Buffer.from(data));
  } catch (err) {
    console.error("Failed to persist database to disk:", err);
  }
}

function runMigrations() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT,
      category TEXT DEFAULT 'Worship',
      language TEXT DEFAULT 'en',
      default_bg TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS song_sections (
      id TEXT PRIMARY KEY,
      song_id TEXT NOT NULL,
      section_type TEXT NOT NULL, -- verse, chorus, bridge, tag, intro, outro
      order_index INTEGER NOT NULL,
      content TEXT NOT NULL,
      FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bible_verses (
      id TEXT PRIMARY KEY,
      translation TEXT NOT NULL,
      book TEXT NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      text TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sermons (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      preacher TEXT,
      date TEXT,
      main_scripture TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sermon_slides (
      id TEXT PRIMARY KEY,
      sermon_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title TEXT,
      content TEXT NOT NULL,
      slide_type TEXT DEFAULT 'point',
      FOREIGN KEY (sermon_id) REFERENCES sermons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      schedule_date TEXT,
      bg_color TEXT DEFAULT '#1c1f26',
      display_duration INTEGER DEFAULT 10,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      kind TEXT NOT NULL, -- image, video, audio
      category TEXT DEFAULT 'general',
      thumbnail TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS service_plans (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      service_date TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS service_items (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      item_type TEXT NOT NULL, -- song, bible, sermon, announcement, media, quick_slide
      title TEXT NOT NULL,
      ref_id TEXT,
      content_json TEXT,
      FOREIGN KEY (plan_id) REFERENCES service_plans(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      user_id TEXT,
      action TEXT NOT NULL,
      details TEXT
    );
  `);
}

function seedInitialData() {
  // Check if songs exist
  const res = db.exec("SELECT COUNT(*) as count FROM songs");
  if (res.length > 0 && res[0].values[0][0] > 0) return; // already seeded

  // Seed default admin and operator
  db.run("INSERT OR IGNORE INTO users (id, username, display_name, role) VALUES ('u1', 'admin', 'Lead Administrator', 'admin')");
  db.run("INSERT OR IGNORE INTO users (id, username, display_name, role) VALUES ('u2', 'operator', 'Media Operator', 'operator')");

  // Seed default settings
  const defaultSettings = [
    ['church_name', 'Agape International Church'],
    ['church_logo', ''],
    ['font_family', 'Montserrat'],
    ['font_size', '56'],
    ['theme', 'dark'],
    ['auto_advance_song_to_sermon', 'false'],
    ['transition_type', 'fade'],
    ['transition_speed', '400']
  ];
  for (const [k, v] of defaultSettings) {
    db.run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", [k, v]);
  }

  // Seed Sample Song (Dunsin Oyekan matching screenshot!)
  const songId1 = 's_dunsin_1';
  db.run("INSERT INTO songs (id, title, author, category, language) VALUES (?, ?, ?, ?, ?)",
    [songId1, 'You Have Captured My Heart', 'Dunsin Oyekan', 'Worship', 'en']);

  const sectionsSong1 = [
    ['sec_1', songId1, 'SOLO', 1, 'You have captured my heart\nConsumed my heart'],
    ['sec_2', songId1, 'CHORUS', 2, 'With your love\nWith your love'],
    ['sec_3', songId1, 'VERSE 1', 3, 'My life is yours\nForever yours\n(Repeat 2x)'],
    ['sec_4', songId1, 'VERSE 2', 4, 'All to Jesus I surrender\nAll to Him I freely give'],
    ['sec_5', songId1, 'CHORUS', 5, 'You have captured my heart\nConsumed my heart\nWith your love'],
    ['sec_6', songId1, 'CHORUS UP NEXT', 6, 'With your love\nJesus, your love']
  ];
  for (const s of sectionsSong1) {
    db.run("INSERT INTO song_sections (id, song_id, section_type, order_index, content) VALUES (?, ?, ?, ?, ?)", s);
  }

  // Seed Amharic Worship Song
  const songId2 = 's_amharic_1';
  db.run("INSERT INTO songs (id, title, author, category, language) VALUES (?, ?, ?, ?, ?)",
    [songId2, 'እግዚአብሔር መልካም ነው (God is Good)', 'Worship Team', 'Praise', 'am']);

  const sectionsSong2 = [
    ['sec_am_1', songId2, 'VERSE 1', 1, 'እግዚአብሔር መልካም ነው\nምህረቱ ለዘላለም ነው\nእግዚአብሔር መልካም ነው'],
    ['sec_am_2', songId2, 'CHORUS', 2, 'ሃሌ ሉያ ለእግዚአብሔር\nሃሌ ሉያ ለዘላለም\nስሙ የተመሰገነ ይሁን'],
    ['sec_am_3', songId2, 'VERSE 2', 3, 'በህይወቴ ሙሉ ያደረገውን\nቸርነቱን አስባለሁ\nአመሰግነዋለሁ']
  ];
  for (const s of sectionsSong2) {
    db.run("INSERT INTO song_sections (id, song_id, section_type, order_index, content) VALUES (?, ?, ?, ?, ?)", s);
  }

  // Seed Bible Verses (English and Amharic)
  const verses = [
    ['b_1', 'KJV', 'John', 3, 16, 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'],
    ['b_2', 'KJV', 'Psalms', 23, 1, 'The Lord is my shepherd; I shall not want.'],
    ['b_3', 'KJV', 'Psalms', 23, 2, 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.'],
    ['b_4', 'KJV', 'Romans', 8, 28, 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.'],
    ['b_5', 'AMH', 'ዮሐንስ', 3, 16, 'በእርሱ የሚያምን ሁሉ የዘላለም ሕይወት እንዲኖረው እንጂ እንዳይጠፋ እግዚአብሔር አንድያ ልጁን እስኪሰጥ ድረስ ዓለሙን እንዲሁ ወዶአልና።'],
    ['b_6', 'AMH', 'መዝሙረ ዳዊት', 23, 1, 'እግዚአብሔር እረኛዬ ነው፥ የሚያሳጣኝም የለም።']
  ];
  for (const v of verses) {
    db.run("INSERT INTO bible_verses (id, translation, book, chapter, verse, text) VALUES (?, ?, ?, ?, ?, ?)", v);
  }

  // Seed Sample Sermon
  const sermonId = 'sermon_1';
  db.run("INSERT INTO sermons (id, title, preacher, date, main_scripture, notes) VALUES (?, ?, ?, ?, ?, ?)",
    [sermonId, 'Walking in Divine Grace', 'Pastor Samuel', 'Sunday Service', 'Romans 8:28', 'Keep focus on God\'s unconditional favor']);

  const sermonSlides = [
    ['ssl_1', sermonId, 1, 'Walking in Divine Grace', 'Pastor Samuel | Sunday Worship Service', 'title'],
    ['ssl_2', sermonId, 2, 'Point 1: Grace is Unmerited Favor', 'Romans 8:28 - Everything works for good according to His purpose', 'point'],
    ['ssl_3', sermonId, 3, 'Point 2: Trusting Through the Storm', 'Philippians 4:13 - I can do all things through Christ who strengthens me', 'point'],
    ['ssl_4', sermonId, 4, 'Closing Declaration', 'We walk by faith, not by sight. Amen.', 'point']
  ];
  for (const sl of sermonSlides) {
    db.run("INSERT INTO sermon_slides (id, sermon_id, order_index, title, content, slide_type) VALUES (?, ?, ?, ?, ?, ?)", sl);
  }

  // Seed Sample Service Plan
  const planId = 'plan_sunday_1';
  db.run("INSERT INTO service_plans (id, title, service_date, notes) VALUES (?, ?, ?, ?)",
    [planId, 'Sunday Main Worship Service', '2026-11-30', 'Dunsin Oyekan setlist + Sermon']);

  const items = [
    ['item_1', planId, 1, 'song', 'You Have Captured My Heart', songId1, ''],
    ['item_2', planId, 2, 'song', 'እግዚአብሔር መልካም ነው (God is Good)', songId2, ''],
    ['item_3', planId, 3, 'bible', 'John 3:16', 'b_1', ''],
    ['item_4', planId, 4, 'sermon', 'Walking in Divine Grace', sermonId, '']
  ];
  for (const it of items) {
    db.run("INSERT INTO service_items (id, plan_id, order_index, item_type, title, ref_id, content_json) VALUES (?, ?, ?, ?, ?, ?, ?)", it);
  }

  // Seed Announcement
  db.run("INSERT INTO announcements (id, title, description, schedule_date) VALUES (?, ?, ?, ?)",
    ['ann_1', 'Midweek Prayer & Communion', 'Wednesday at 6:30 PM in the Main Sanctuary', 'Every Wednesday']);
}

// Helper query wrappers returning pure objects
function queryAll(sql, params = []) {
  if (!db) return [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function execute(sql, params = []) {
  if (!db) return false;
  db.run(sql, params);
  saveDatabase();
  return true;
}

module.exports = {
  initDatabase,
  queryAll,
  queryOne,
  execute,
  saveDatabase
};
