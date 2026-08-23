import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function ProfileScreen({ navigation }) {
  // Estados para los inputs
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [treatments, setTreatments] = useState('');
  const [loading, setLoading] = useState(false); // Estado para la rueda de carga
  
  const skinGoalsOptions = ['Reducir acné', 'Hidratación profunda', 'Antienvejecimiento', 'Unificar tono', 'Reducir rojeces'];
  const [selectedGoals, setSelectedGoals] = useState([]);

  const pantryOptions = ['Arroz', 'Huevos', 'Avena', 'Pollo', 'Tomate'];
  const [selectedPantry, setSelectedPantry] = useState(['Arroz', 'Huevos', 'Pollo']);

  const toggleGoal = (goal) => {
    setSelectedGoals(prev => prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]);
  };

  const togglePantry = (item) => {
    setSelectedPantry(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  // LÓGICA PARA CONECTAR CON GEMINI PRO
  const handleGeneratePlan = async () => {
    if (!age || !weight || !height) {
      Alert.alert("Faltan datos", "Por favor llena al menos tu edad, peso y altura.");
      return;
    }

    setLoading(true);

    try {
      // ⚠️ CAMBIA 'TU_IP_AQUI' POR TU IP REAL (ej. 192.168.1.15)
      const response = await fetch('http://10.215.215.16:3000/api/generate-diet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: {
            age, weight, height,
            activity: "Moderada", // Por defecto por ahora
            treatments: treatments || "Ninguno",
            skinGoals: selectedGoals,
            pantry: selectedPantry
          }
        })
      });

      const data = await response.json();
      setLoading(false);

      if (data.success) {
        // Viajamos a la pantalla del plan y le pasamos los datos generados por Gemini!
        navigation.navigate('Historial', { planData: data });
      } else {
        Alert.alert('Error', data.error || 'No se pudo generar el plan.');
      }
    } catch (error) {
      setLoading(false);
      console.error(error);
      Alert.alert('Error de conexión', `Detalle técnico: ${error.toString()}`);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={28} color="#006400" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mi Perfil de{'\n'}Salud</Text>
        <Image source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }} style={styles.profilePic} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleContainer}>
          <MaterialIcons name="fitness-center" size={20} color="#006400" />
          <Text style={styles.sectionTitle}>Físico</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.inputContainerHalf}>
            <Text style={styles.label}>Edad</Text>
            <TextInput style={styles.input} placeholder="Ej. 28" keyboardType="numeric" value={age} onChangeText={setAge} />
          </View>
          <View style={styles.inputContainerHalf}>
            <Text style={styles.label}>Peso (kg)</Text>
            <TextInput style={styles.input} placeholder="Ej. 65" keyboardType="numeric" value={weight} onChangeText={setWeight} />
          </View>
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Altura (cm)</Text>
          <TextInput style={styles.input} placeholder="Ej. 170" keyboardType="numeric" value={height} onChangeText={setHeight} />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleContainer}>
          <MaterialIcons name="face" size={20} color="#006400" />
          <Text style={styles.sectionTitle}>Piel</Text>
        </View>
        
        {/* BOTÓN DE CÁMARA CORREGIDO (SOLO UNO) */}
        <TouchableOpacity style={styles.cameraUploadBox} onPress={() => navigation.navigate('Piel')}>
          <MaterialIcons name="photo-camera" size={32} color="#00bfff" />
          <Text style={styles.cameraText}>Subir foto de mi piel</Text>
        </TouchableOpacity>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Tratamientos actuales</Text>
          <TextInput style={styles.input} placeholder="Ej. Retinol..." value={treatments} onChangeText={setTreatments} />
        </View>

        <Text style={styles.label}>Objetivos de la piel</Text>
        <View style={styles.tagsContainer}>
          {skinGoalsOptions.map((goal, index) => (
            <TouchableOpacity key={index} style={[styles.tag, selectedGoals.includes(goal) ? styles.tagSelected : styles.tagUnselected]} onPress={() => toggleGoal(goal)}>
              <Text style={selectedGoals.includes(goal) ? styles.tagTextSelected : styles.tagTextUnselected}>{goal}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleContainer}>
          <MaterialIcons name="kitchen" size={20} color="#8B4513" />
          <Text style={styles.sectionTitle}>Mi Despensa</Text>
        </View>
        <View style={styles.tagsContainer}>
          {pantryOptions.map((item, index) => (
            <TouchableOpacity key={index} style={[styles.tag, selectedPantry.includes(item) ? styles.tagSelected : styles.tagUnselected]} onPress={() => togglePantry(item)}>
              <Text style={selectedPantry.includes(item) ? styles.tagTextSelected : styles.tagTextUnselected}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.generateButton} onPress={handleGeneratePlan} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.generateButtonText}>Guardar y Generar Plan ✨</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', paddingHorizontal: 20, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#006400', textAlign: 'center' },
  profilePic: { width: 40, height: 40, borderRadius: 20 },
  section: { marginBottom: 25 },
  sectionTitleContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#006400', marginLeft: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  inputContainer: { marginBottom: 15 },
  inputContainerHalf: { width: '48%', marginBottom: 15 },
  label: { fontSize: 12, color: '#666', marginBottom: 5 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 10, fontSize: 14 },
  cameraUploadBox: { backgroundColor: '#F0F8FF', borderWidth: 1, borderColor: '#E0E0E0', borderStyle: 'dashed', borderRadius: 15, padding: 20, alignItems: 'center', marginBottom: 15 },
  cameraText: { color: '#666', marginTop: 8, fontSize: 12 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, marginRight: 8, marginBottom: 8, borderWidth: 1 },
  tagSelected: { backgroundColor: '#006400', borderColor: '#006400' },
  tagUnselected: { backgroundColor: '#FFF', borderColor: '#CCC' },
  tagTextSelected: { color: '#FFF', fontWeight: 'bold' },
  tagTextUnselected: { color: '#333' },
  generateButton: { backgroundColor: '#006400', paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginTop: 10 },
  generateButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});