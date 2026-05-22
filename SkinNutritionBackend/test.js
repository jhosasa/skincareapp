// Asegúrate de poner tu NUEVA API Key aquí
const API_KEY = "AIzaSyBEU121tn8MFSX01zyPOOCiUx7CUDPJl-8"; 

async function descubrirModelos() {
  console.log("Preguntándole a Google qué modelos tienes disponibles...");
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.error) {
      console.error("Error de acceso:", data.error.message);
      return;
    }

    console.log("\n=========================================");
    console.log("✅ MODELOS DISPONIBLES PARA TU CUENTA:");
    console.log("=========================================\n");
    
    data.models.forEach(model => {
      // Filtramos solo los modelos que sirven para generar contenido (texto/imágenes)
      if (model.supportedGenerationMethods.includes("generateContent")) {
         // Limpiamos el texto para que te dé exactamente lo que hay que poner en Node
         const nombreLimpio = model.name.replace('models/', '');
         console.log(`-> ${nombreLimpio}`);
      }
    });
    console.log("\n=========================================");
    
  } catch (error) {
    console.error("Error de red:", error);
  }
}

descubrirModelos();