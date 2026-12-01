import { Alert, Platform } from 'react-native';

// Alert.alert de React Native no hace nada en la web, así que ahí usamos window.alert.
export function avisar(titulo: string, mensaje?: string) {
  if (Platform.OS === 'web') {
    window.alert(mensaje ? `${titulo}\n${mensaje}` : titulo);
  } else {
    Alert.alert(titulo, mensaje);
  }
}
