import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View, Image, Alert } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { insertScan } from '../database/db'; // Importamos la base de datos

export default function FoodCameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState(null);
  const cameraRef = useRef(null);
  const isFocused = useIsFocused();

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Necesitamos tu permiso para usar la cámara.</Text>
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
      } catch (error) { console.error(error); }
    }
  };

  // NUEVO: Función con validación (escudo protector)
  // NUEVO: Función que envía la foto al servidor y guarda la respuesta
  const analyzeFood = async () => {
    if (!photo || !photo.base64) {
      console.error("No hay foto para analizar");
      return; 
    }

    try {
      // 1. Llamamos a nuestro servidor Node.js
      const response = await fetch('http://10.0.2.2:3000/api/analyze/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: photo.base64 })
      });

      const data = await response.json();

      // 2. Si el servidor responde bien, guardamos el resultado de la IA en SQLite
      if (data.success) {
        await insertScan('food', photo.uri, data.result);
        Alert.alert('¡Análisis completado!', 'Ve a la pestaña Historial para ver los resultados.');
      } else {
        Alert.alert('Error', 'El servidor no pudo analizar la imagen.');
      }

      setPhoto(null); 
    } catch (error) {
      console.error("Error al conectar con el servidor:", error);
      Alert.alert('Error de conexión', '¿El servidor de Node.js está encendido?');
    }
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: photo.uri }} style={styles.camera} />
        <View style={styles.previewButtons}>
          <Button title="Cancelar" onPress={() => setPhoto(null)} color="#666" />
          <Button title="Analizar Comida 🍎" onPress={analyzeFood} color="#2ecc71" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isFocused ? (
        <CameraView style={StyleSheet.absoluteFillObject} facing="back" ref={cameraRef} />
      ) : (
        <View style={styles.cameraNotActive}><Text>Cámara no activa</Text></View>
      )}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={takePicture}>
          <Text style={styles.text}>📸 Capturar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  message: { textAlign: 'center', paddingBottom: 10, paddingHorizontal: 20 },
  buttonContainer: { position: 'absolute', bottom: 40, width: '100%', flexDirection: 'row', justifyContent: 'center' },
  button: { backgroundColor: 'rgba(0,0,0,0.6)', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 25 },
  text: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  previewButtons: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, backgroundColor: '#fff' },
  camera: { flex: 1 },
  cameraNotActive: { flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' }
});