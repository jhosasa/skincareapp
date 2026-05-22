import { useEffect } from "react";
import { initDB } from "./src/database/db"; // <-- Importamos la función
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  // useEffect hace que esto se ejecute una sola vez al abrir la app
  useEffect(() => {
    initDB();
  }, []);

  return <AppNavigator />;
}
