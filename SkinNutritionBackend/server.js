const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ==========================================
// 1. Configuración de Gemini Dual-Model
// ==========================================
// Asegúrate de usar tu API Key real
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Instancia 1: Para visión (calorías de comida y análisis de piel)
const flashModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Instancia 2: Para texto (generación de dieta basada en perfil)
const proModel = genAI.getGenerativeModel({ model: "gemini-pro" });

app.get('/', (req, res) => {
  res.send('Servidor AI de GlowHealth funcionando 🚀');
});

// ==========================================
// 2. Endpoints de Análisis (Visión) - Usando FLASH
// ==========================================

// --- RUTA PARA CALORÍAS DE COMIDA (Gemini Flash) ---
app.post('/api/analyze/meal', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'No se envió ninguna imagen' });

    console.log('🍎 Estimando calorías con Gemini Flash...');

    // Limpiamos el prefijo si existe
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    // Prompt ajustado para tu nueva UI de confirmación
    const prompt = "Analiza esta imagen de comida. Estima las calorías totales visibles en kcal como un número entero. Sé conciso. Ejemplo de respuesta: '450'";

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: "image/jpeg"
      }
    };

    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();

    // Intentamos extraer el número. Si la IA responde texto, limpiamos.
    const caloriesEst = parseInt(responseText.replace(/\D/g, ''));

    if (isNaN(caloriesEst)) {
      res.json({ success: true, result: "No se pudieron estimar las calorías." });
    } else {
      res.json({ success: true, result: `${caloriesEst}` }); // Enviamos solo el número
    }

  } catch (error) {
    console.error('Error en calorías:', error);
    res.status(500).json({ success: false, result: 'Error estimando calorías.' });
  }
});

// --- RUTA PARA PIEL (Gemini Flash) ---
app.post('/api/analyze/skin', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'No se envió ninguna imagen' });

    console.log('✨ Analizando piel con Gemini Flash...');

    // Limpiamos el prefijo si existe
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = "Eres un dermatólogo amable. Analiza esta imagen facial. Identifica brillo, sequedad, enrojecimiento o acné visibles. Da 2 consejos básicos y advierte que esto no reemplaza una consulta médica. Usa viñetas y emojis.";

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: "image/jpeg"
      }
    };

    const result = await model.generateContent([prompt, imagePart]);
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
    // Recibiremos todo el perfil del usuario de la mobile (image_3.png)
    const { profile } = req.body; 
    
    if (!profile) return res.status(400).json({ error: 'Perfil de salud no recibido' });

    console.log('🧬 Generando plan con Gemini Pro...');

    // Construimos el prompt usando los datos del perfil
    const prompt = `Eres un nutricionista experto y dermatólogo amable. Genera un plan diario personalizado para hoy basado en este perfil:
      - Físico: ${profile.age} años, ${profile.weight} kg, ${profile.height} cm, nivel de actividad ${profile.activity}.
      - Piel: Tratamientos actuales: ${profile.treatments}, Objetivos: ${profile.skinGoals.join(', ')}.
      - Despensa: Alimentos disponibles: ${profile.pantry.join(', ')}.

      Genera un plan con:
      1. Desayuno (un plato que use la despensa, p.ej. "Avena con manzana 🍎").
      2. Almuerzo (p.ej. "Arroz con pollo y ensalada 🥗").
      3. Merienda (p.ej. "Batido de arándanos").
      4. Cena (p.ej. "Pollo a la plancha con espárragos").
      5. Meta de hidratación sugerida (p.ej. "2.5 L").

      Responde en formato JSON amigable para la móvil. Ejemplo: {"success": true, "desayuno": "Avena...", "almuerzo": "Arroz...", "metaHidratacion": "2.5 L"}`;

    const result = await proModel.generateContent(prompt);
    const responseText = result.response.text();
    
    // Intentamos parsear la respuesta como JSON
    try {
      const planData = JSON.parse(responseText);
      res.json(planData);
    } catch (parseError) {
      console.error("Error al parsear el JSON de Gemini Pro:", parseError);
      res.status(500).json({ success: false, error: "La IA no generó un formato compatible." });
    }

  } catch (error) {
    console.error('Error en dieta:', error);
    res.status(500).json({ success: false, error: 'Error generando el plan.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Backend de GlowHealth corriendo en http://192.168.100.5:${PORT}`);
});