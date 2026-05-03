import { supabase } from '../lib/supabase';

const BUCKET = 'property-images';

export async function uploadPropertyImages(files) {
  const uploads = [];

  for (const file of files) {
    const extension = file.name.split('.').pop();
    const path = `submissions/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    uploads.push(data.publicUrl);
  }

  return uploads;
}

export async function createPropertySubmission(payload) {
  const { data, error } = await supabase.from('properties').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function getPublishedProperties() {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getPropertyById(id) {
  const { data, error } = await supabase.from('properties').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}
