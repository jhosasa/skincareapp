require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ==========================================
// 1. Configuración de Gemini Dual-Model
// ==========================================
if (!process.env.GEMINI_API_KEY) {
  console.error('Falta GEMINI_API_KEY en el archivo .env');
  process.exit(1);
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Modelos actualizados y verificados en tu cuenta:
const flashModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
const proModel = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

app.get('/', (req, res) => {
  res.send('Servidor AI de GlowHealth funcionando 🚀');
});

// ==========================================
// 2. Endpoints de Análisis (Visión) - Usando FLASH
// ==========================================

// --- RUTA PARA CALORÍAS DE COMIDA (Gemini Flash) ---
app.post('/api/analyze/meal', async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'No se envió ninguna imagen' });

    console.log('🍎 Estimando calorías con Gemini 2.5 Flash...');

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = "Analiza esta imagen de comida. Estima las calorías totales visibles en kcal como un número entero. Sé conciso. Ejemplo de respuesta: '450'";

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: mimeType || "image/jpeg"
      }
    };

    const result = await flashModel.generateContent([prompt, imagePart]);
    const responseText = result.response.text();

    const caloriesEst = parseInt(responseText.replace(/\D/g, ''));

    if (isNaN(caloriesEst)) {
      res.json({ success: true, result: "No se pudieron estimar las calorías." });
    } else {
      res.json({ success: true, result: `${caloriesEst}` });
    }

  } catch (error) {
    console.error('Error en calorías:', error);
    res.status(500).json({ success: false, result: 'Error estimando calorías.' });
  }
});

// --- RUTA PARA PIEL (Gemini Flash) ---
app.post('/api/analyze/skin', async (req, res) => {
  try {
    // CORREGIDO: Extraemos correctamente ambas variables del cuerpo de la petición
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'No se envió ninguna imagen' });

    console.log('✨ Analizando piel con Gemini 2.5 Flash...');

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = "Eres un dermatologo amable. Analiza esta imagen facial. Identifica brillo, sequedad, enrojecimiento o acné visibles. Da 2 consejos básicos y advierte que esto no reemplaza una consulta médica. Usa viñetas y emojis.";

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: mimeType || "image/jpeg"
      }
    };

    const result = await flashModel.generateContent([prompt, imagePart]);
    const responseText = result.response.text();

    res.json({ success: true, result: responseText });
  } catch (error) {
    console.error('Error en piel:', error);
    res.status(500).json({ success: false, result: 'Error analizando la piel.' });
  }
});

// ==========================================
// 3. Endpoints de Generación (Texto) - Usando PRO
// ==========================================

// --- RUTA PARA GENERAR DIETA (Gemini Pro) ---
app.post('/api/generate-diet', async (req, res) => {
  try {
    const { profile } = req.body; 
    if (!profile) return res.status(400).json({ error: 'Perfil de salud no recibido' });

    console.log('🧬 Generando plan con Gemini 2.5 Pro...');

    const prompt = `Eres un nutricionista experto y dermatólogo amable. Genera un plan diario personalizado para hoy basado en este perfil:
      - Físico: ${profile.age} years, ${profile.weight} kg, ${profile.height} cm, nivel de actividad ${profile.activity}.
      - Piel: Tratamientos actuales: ${profile.treatments}, Objetivos: ${profile.skinGoals.join(', ')}.
      - Despensa: Alimentos disponibles: ${profile.pantry.join(', ')}.

      Genera un plan con:
      1. Desayuno
      2. Almuerzo
      3. Merienda
      4. Cena
      5. Meta de hidratación sugerida

      Responde estrictamente en formato JSON válido. Ejemplo: {"success": true, "desayuno": "Avena...", "almuerzo": "Arroz...", "metaHidratacion": "2.5 L"}`;

    const result = await proModel.generateContent(prompt);
    let responseText = result.response.text();
    
    responseText = responseText.replace(/```json|```/g, "").trim();

    try {
      const planData = JSON.parse(responseText);
      res.json(planData);
    } catch (parseError) {
      console.error("Error al parsear el JSON de Gemini Pro:", parseError);
      res.status(500).json({ success: false, error: "La IA no generó un formato compatible.", raw: responseText });
    }

  } catch (error) {
    console.error('Error en dieta:', error);
    res.status(500).json({ success: false, error: 'Error generando el plan.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Backend de GlowHealth corriendo en http://localhost:${PORT}`);
});