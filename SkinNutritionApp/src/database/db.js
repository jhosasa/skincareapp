import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('skinnutrition.db');

export const initDB = () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS food_scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        imageUri TEXT,
        analysisResult TEXT,
        date TEXT
      );
      CREATE TABLE IF NOT EXISTS skin_scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        imageUri TEXT,
        analysisResult TEXT,
        date TEXT
      );
    `);
    console.log('✅ Base de datos inicializada correctamente');
  } catch (error) {
    console.error('❌ Error al inicializar:', error);
  }
};

export const insertScan = async (type, imageUri, analysisResult) => {
  try {
    const date = new Date().toISOString();
    const table = type === 'food' ? 'food_scans' : 'skin_scans';
    await db.runAsync(
      `INSERT INTO ${table} (imageUri, analysisResult, date) VALUES (?, ?, ?)`,
      [imageUri, analysisResult, date]
    );
    console.log(`✅ Guardado en ${table}`);
  } catch (error) {
    console.error('Error al insertar:', error);
  }
};

export const getAllScans = async () => {
  try {
    // Obtenemos comidas
    const food = await db.getAllAsync('SELECT id, imageUri, analysisResult, date, "Comida 🍎" as type FROM food_scans');
    // Obtenemos piel
    const skin = await db.getAllAsync('SELECT id, imageUri, analysisResult, date, "Piel ✨" as type FROM skin_scans');
    
    const combined = [...food, ...skin].sort((a, b) => new Date(b.date) - new Date(a.date));
    return combined;
  } catch (error) {
    console.error('Error al obtener historial:', error);
    return [];
  }
};