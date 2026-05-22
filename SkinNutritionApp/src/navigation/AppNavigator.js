import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { View, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import FoodCameraScreen from '../screens/FoodCameraScreen';
import SkinCameraScreen from '../screens/SkinCameraScreen'; 
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false, // Ocultamos el header feo por defecto para usar los tuyos personalizados
          tabBarShowLabel: false, // Oculta los textos de abajo para que quede limpio como tu diseño
          tabBarStyle: styles.tabBar,
          tabBarIcon: ({ focused }) => {
            let iconName;

            // Asignamos los iconos exactos de tu nueva interfaz
            if (route.name === 'Perfil') {
              iconName = 'person-outline';
            } else if (route.name === 'Historial') {
              iconName = 'access-time'; // El reloj del centro
            } else if (route.name === 'Comida') {
              iconName = 'crop-free'; // El recuadro de escáner de la derecha
            }

            return (
              // Este View crea el óvalo verde contenedor cuando la pestaña está activa
              <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
                <MaterialIcons 
                  name={iconName} 
                  size={24} 
                  color={focused ? '#FFF' : '#555'} 
                />
              </View>
            );
          },
        })}
      >
        {/* PESTAÑA 1: PERFIL */}
        <Tab.Screen name="Perfil" component={ProfileScreen} />
        
        {/* PESTAÑA 2: PLAN / HISTORIAL */}
        <Tab.Screen name="Historial" component={HistoryScreen} />
        
        {/* PESTAÑA 3: CÁMARA DE COMIDA (ESCÁNER) */}
        <Tab.Screen name="Comida" component={FoodCameraScreen} />

        {/* PESTAÑA OCULTA: CÁMARA DE PIEL */}
        {/* Se registra para poder usar navigation.navigate('Piel'), pero no aparece en la barra */}
        <Tab.Screen 
          name="Piel" 
          component={SkinCameraScreen} 
          options={{
            tabBarButton: () => null, // Esto la borra visualmente de la barra inferior
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFF',
    height: 70,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingBottom: 12,
    paddingTop: 10,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 5, // Sombra para Android
    shadowColor: '#000', // Sombra para iOS
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  iconWrapper: {
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperActive: {
    backgroundColor: '#006400', // El color verde oscuro oficial de tu diseño GlowHealth
  },
});