import { CameraView, useCameraPermissions } from "expo-camera";
import { useState, useRef } from "react";
import {
  Button,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { insertScan } from "../database/db";

export default function FoodCameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false); // Estado para controlar la espera de la IA
  const cameraRef = useRef(null);
  const isFocused = useIsFocused();

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          Necesitamos tu permiso para usar la cámara.
        </Text>
        <Button onPress={requestPermission} title="Otorgar Permiso" />
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const options = { quality: 0.1, base64: true };
        const data = await cameraRef.current.takePictureAsync(options);
        setPhoto(data);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const analyzeFood = async () => {
    // 1. Verificamos si la foto realmente se procesó bien en la memoria
    if (!photo || !photo.base64) {
      Alert.alert(
        "Error interno",
        "La cámara no generó el código Base64 de la foto.",
      );
      return;
    }

    setLoading(true);

    try {
      const fileExtension = photo.uri.split(".").pop();
      const detectedMimeType =
        fileExtension === "png" ? "image/png" : "image/jpeg";

      // 2. Intentamos hacer la petición
      const response = await fetch(
        "http://10.215.215.16:3000/api/analyze/meal",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: photo.base64,
            mimeType: detectedMimeType,
          }),
        },
      );

      // 3. Verificamos si el servidor dio un error (ej. 500) antes de intentar leer JSON
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `El servidor falló con código ${response.status}: ${errorText}`,
        );
      }

      // 4. Si todo va bien, leemos la respuesta
      const data = await response.json();

      if (data.success) {
        await insertScan("food", photo.uri, data.result);
        Alert.alert(
          "¡Análisis Completado! 🍎",
          `Calorías estimadas: ${data.result} kcal\n\nGuardado en tu historial.`,
        );
      } else {
        Alert.alert(
          "La IA falló",
          data.result || "No se pudieron calcular las calorías.",
        );
      }
    } catch (error) {
      // 5. SI ALGO FALLA, ESTO NOS DIRÁ QUÉ FUE EXACTAMENTE
      console.error("Fallo capturado:", error);
      Alert.alert("Fallo en el proceso", error.message);
    } finally {
      setLoading(false);
      setPhoto(null); // Limpiamos la foto al terminar
    }
  };

  // Vista de vista previa de la foto tomada
  if (photo) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: photo.uri }} style={styles.camera} />

        <View style={styles.previewButtons}>
          {loading ? (
            // Mientras la IA piensa, mostramos un spinner y ocultamos los botones
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#006400" />
              <Text style={styles.loadingText}>
                Gemini Flash está calculando las calorías...
              </Text>
            </View>
          ) : (
            <>
              <Button
                title="Cancelar"
                onPress={() => setPhoto(null)}
                color="#666"
              />
              <Button
                title="Analizar Comida 🍎"
                onPress={analyzeFood}
                color="#006400"
              />
            </>
          )}
        </View>
      </View>
    );
  }

  // Vista de la cámara activa
  return (
    <View style={styles.container}>
      {isFocused ? (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          ref={cameraRef}
        />
      ) : (
        <View style={styles.cameraNotActive}>
          <Text style={{ color: "#fff" }}>Cámara en pausa</Text>
        </View>
      )}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={takePicture}>
          <Text style={styles.text}>📸 Escanear Plato</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  message: { textAlign: "center", paddingBottom: 10, paddingHorizontal: 20 },
  buttonContainer: {
    position: "absolute",
    bottom: 90,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
  }, // Subido un poco por la TabBar
  button: {
    backgroundColor: "#006400",
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 25,
    elevation: 3,
  },
  text: { fontSize: 18, fontWeight: "bold", color: "white" },
  previewButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 25,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    minHeight: 100,
  },
  camera: { flex: 1 },
  cameraNotActive: {
    flex: 1,
    backgroundColor: "black",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  loadingText: { marginTop: 10, color: "#333", fontWeight: "500" },
});
