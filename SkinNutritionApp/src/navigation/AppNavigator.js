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
          headerShown: false, 
          tabBarShowLabel: false, 
          tabBarStyle: styles.tabBar,
          tabBarIconStyle: styles.tabBarIconContainer, // Asegura espacio para el óvalo
          tabBarIcon: ({ focused }) => {
            let iconName;

            if (route.name === 'Perfil') {
              iconName = 'person-outline';
            } else if (route.name === 'Historial') {
              iconName = 'access-time'; 
            } else if (route.name === 'Comida') {
              iconName = 'crop-free'; 
            }

            return (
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
        <Tab.Screen name="Perfil" component={ProfileScreen} />
        <Tab.Screen name="Historial" component={HistoryScreen} />
        <Tab.Screen name="Comida" component={FoodCameraScreen} />

        <Tab.Screen 
          name="Piel" 
          component={SkinCameraScreen} 
          options={{
            tabBarButton: () => null, 
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFF',
    height: 75,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 5, 
    shadowColor: '#000', 
    shadowOpacity: 0.06,
    shadowRadius: 10,
    justifyContent: 'center', // Centra verticalmente los elementos internos
  },
  tabBarIconContainer: {
    top: 5, // Baja ligeramente el contenedor del ícono para que quede centrado en la barra
  },
  iconWrapper: {
    width: 55,           // Ancho fijo para formar la píldora perfecta
    height: 35,          // Alto fijo que no rompe el contenedor de React Navigation
    borderRadius: 18,    // La mitad del alto aproximado para mantenerlo ovalado
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperActive: {
    backgroundColor: '#006400', // Verde oscuro de GlowHealth
  },
});