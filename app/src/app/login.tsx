import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Boton, Campo, Chip, Pantalla, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C } from '@/lib/tema';

export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'registro'>('entrar');
  const [nombre, setNombre] = useState('');
  const [carrera, setCarrera] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviar = async () => {
    setError('');
    if (!correo.trim() || clave.length < 6) return setError('Escribe tu correo y una contraseña de 6 caracteres o más.');
    if (modo === 'registro' && !nombre.trim()) return setError('Escribe tu nombre.');
    setCargando(true);
    const { data, error } =
      modo === 'entrar'
        ? await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave })
        : await supabase.auth.signUp({
            email: correo.trim(),
            password: clave,
            options: { data: { nombre: nombre.trim(), carrera: carrera.trim() } },
          });
    setCargando(false);
    if (error) {
      return setError(
        error.message.includes('Invalid login')
          ? 'Correo o contraseña incorrectos.'
          : error.message.includes('already registered')
            ? 'Ese correo ya tiene cuenta. Entra con él.'
            : error.message,
      );
    }
    if (!data.session) return setError('Revisa tu correo para confirmar la cuenta.');
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Pantalla>
      <View style={{ alignItems: 'center', gap: 4, marginVertical: 8 }}>
        <Text style={{ fontSize: 44 }}>🎈</Text>
        <Text style={[s.titulo, { fontSize: 26 }]}>MiGlobo</Text>
        <Text style={s.suave}>El mercado de los emprendedores de CUCEI</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
        <Chip texto="Ya tengo cuenta" activo={modo === 'entrar'} onPress={() => setModo('entrar')} />
        <Chip texto="Crear cuenta" activo={modo === 'registro'} onPress={() => setModo('registro')} />
      </View>

      {modo === 'registro' && (
        <>
          <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Como te conocen" />
          <Campo etiqueta="Carrera (opcional)" value={carrera} onChangeText={setCarrera} placeholder="Ing. en Computación" />
        </>
      )}
      <Campo
        etiqueta="Correo"
        value={correo}
        onChangeText={setCorreo}
        placeholder="tu@correo.com"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Campo
        etiqueta="Contraseña"
        value={clave}
        onChangeText={setClave}
        placeholder="Mínimo 6 caracteres"
        secureTextEntry
        onSubmitEditing={enviar}
      />
      {!!error && <Text style={{ color: C.rojo, fontWeight: '600' }}>{error}</Text>}
      <Boton titulo={modo === 'entrar' ? 'Entrar' : 'Crear cuenta'} cargando={cargando} onPress={enviar} />
    </Pantalla>
  );
}
