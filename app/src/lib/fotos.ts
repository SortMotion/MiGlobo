import * as ImagePicker from 'expo-image-picker';

import { supabase } from './supabase';

export async function elegirYSubirFoto(userId: string): Promise<string | null> {
    const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.6,
    });
    if (r.canceled || !r.assets[0]) return null;

    const foto = r.assets[0];
    const tipo = foto.mimeType ?? 'image/jpeg';
    const ext = tipo.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
    const ruta = `${userId}/${Date.now()}.${ext}`;
    const datos = await (await fetch(foto.uri)).arrayBuffer();

    const { error } = await supabase.storage.from('fotos').upload(ruta, datos, { contentType: tipo });
    if (error) throw error;
    return supabase.storage.from('fotos').getPublicUrl(ruta).data.publicUrl;
}