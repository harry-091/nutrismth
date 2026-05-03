import { supabase } from '../lib/supabase';

export async function getUsers() {
  const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateUserRole(userId, role) {
  const { data, error } = await supabase.from('users').update({ role }).eq('id', userId).select().single();
  if (error) throw error;
  return data;
}
