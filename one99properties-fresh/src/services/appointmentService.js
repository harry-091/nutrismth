import { supabase } from '../lib/supabase';

export async function createAppointment(payload) {
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      ...payload,
      status: 'new',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getAppointments() {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
