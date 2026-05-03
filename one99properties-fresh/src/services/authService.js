import { supabase } from '../lib/supabase';

export async function signInWithPassword(values) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  });

  if (error) throw error;
  return data;
}

export async function signUpWithPassword(values) {
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: {
        role: values.role,
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentProfile(userId) {
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getAssignableUsers() {
  const { data, error } = await supabase
    .from('users')
    .select('id,email,role')
    .neq('role', 'customer')
    .order('email', { ascending: true });

  if (error) throw error;
  return data || [];
}
