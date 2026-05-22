import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function HistoryScreen({ route }) {
  // Extraemos los datos que nos envía ProfileScreen. Si no hay datos, usamos null.
  const planData = route.params?.planData || null;

  const [waterIntake, setWaterIntake] = useState(0);
  const waterGoal = planData ? parseFloat(planData.metaHidratacion) || 2.5 : 2.5;

  const increaseWater = () => { if (waterIntake < waterGoal) setWaterIntake(prev => prev + 0.25); };
  const decreaseWater = () => { if (waterIntake > 0) setWaterIntake(prev => prev - 0.25); };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tu Plan Hoy</Text>
      </View>

      <View style={styles.objectiveBanner}>
        <MaterialIcons name="flag" size={20} color="#008B8B" />
        <Text style={styles.objectiveText}>
          Objetivo: {planData ? "Plan Activo IA ✨" : "Completa tu perfil para iniciar"}
        </Text>
      </View>

      <View style={styles.hydrationCard}>
        <View style={styles.hydrationRow}>
          <View style={styles.waterIconContainer}>
            <MaterialIcons name="water-drop" size={24} color="#008B8B" />
          </View>
          <View style={styles.hydrationTextContainer}>
            <Text style={styles.hydrationTitle}>Hidratación</Text>
            <Text style={styles.hydrationSubtitle}>{waterIntake}L / {waterGoal}L</Text>
          </View>
          <View style={styles.hydrationControls}>
            <TouchableOpacity onPress={decreaseWater} style={styles.controlButton}>
              <MaterialIcons name="remove" size={20} color="#333" />
            </TouchableOpacity>
            <TouchableOpacity onPress={increaseWater} style={[styles.controlButton, styles.controlButtonPlus]}>
              <MaterialIcons name="add" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${Math.min((waterIntake / waterGoal) * 100, 100)}%` }]} />
        </View>
      </View>

      {/* LISTA DE COMIDAS DINÁMICA */}
      <View style={styles.mealsContainer}>
        <MealCard 
          icon="wb-twilight" title="DESAYUNO" 
          desc={planData ? planData.desayuno : "Esperando plan..."} 
          bgColor="#FFE4E1" iconColor="#CD5C5C" 
        />
        <MealCard 
          icon="restaurant" title="ALMUERZO" 
          desc={planData ? planData.almuerzo : "Esperando plan..."} 
          bgColor="#E8F5E9" iconColor="#2E8B57" 
        />
        <MealCard 
          icon="local-cafe" title="MERIENDA" 
          desc={planData ? planData.merienda : "Esperando plan..."} 
          bgColor="#E0FFFF" iconColor="#008B8B" 
        />
        <MealCard 
          icon="dinner-dining" title="CENA" 
          desc={planData ? planData.cena : "Esperando plan..."} 
          bgColor="#F5F5F5" iconColor="#A9A9A9" 
        />
      </View>
    </ScrollView>
  );
}

// Componente reutilizable
const MealCard = ({ icon, title, desc, bgColor, iconColor }) => (
  <TouchableOpacity style={styles.mealCard}>
    <View style={[styles.mealIconContainer, { backgroundColor: bgColor }]}>
      <MaterialIcons name={icon} size={24} color={iconColor} />
    </View>
    <View style={styles.mealInfo}>
      <Text style={styles.mealTitle}>{title}</Text>
      <Text style={styles.mealDesc} numberOfLines={2}>{desc}</Text>
    </View>
    <MaterialIcons name="chevron-right" size={24} color="#CCC" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', paddingHorizontal: 20, paddingTop: 50 },
  header: { marginBottom: 15 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#002B36' },
  objectiveBanner: { backgroundColor: '#E0FFFF', flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, marginBottom: 20 },
  objectiveText: { marginLeft: 10, color: '#008B8B', fontWeight: '600', fontSize: 14 },
  hydrationCard: { backgroundColor: '#FFF', borderRadius: 15, padding: 20, marginBottom: 25, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  hydrationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
  waterIconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F0FFFF', alignItems: 'center', justifyContent: 'center' },
  hydrationTextContainer: { flex: 1, marginLeft: 15 },
  hydrationTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  hydrationSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
  hydrationControls: { flexDirection: 'row', alignItems: 'center' },
  controlButton: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  controlButtonPlus: { backgroundColor: '#006400' },
  progressBarBackground: { height: 8, backgroundColor: '#F0F0F0', borderRadius: 4, width: '100%' },
  progressBarFill: { height: 8, backgroundColor: '#008B8B', borderRadius: 4 },
  mealsContainer: { marginTop: 5 },
  mealCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  mealIconContainer: { width: 45, height: 45, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  mealInfo: { flex: 1, marginLeft: 15, paddingRight: 10 },
  mealTitle: { fontSize: 10, fontWeight: 'bold', color: '#999', marginBottom: 4, textTransform: 'uppercase' },
  mealDesc: { fontSize: 14, color: '#333', fontWeight: '500' },
});