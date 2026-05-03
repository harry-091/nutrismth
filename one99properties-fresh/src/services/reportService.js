import { supabase } from '../lib/supabase';

export async function getReportsSnapshot() {
  const { data, error } = await supabase.rpc('reports_snapshot');
  if (error) throw error;
  return data?.[0] || {};
}
