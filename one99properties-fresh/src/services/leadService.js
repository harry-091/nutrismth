import { LEAD_SOURCES } from '../config/constants';
import { supabase } from '../lib/supabase';

export async function getDashboardMetrics() {
  const { data, error } = await supabase.rpc('dashboard_metrics');
  if (error) throw error;
  return data?.[0] || {
    total_leads: 0,
    hot_leads: 0,
    converted_leads: 0,
    follow_ups: 0,
    booked_leads: 0,
  };
}

export async function getLeads(filters = {}) {
  let query = supabase
    .from('leads')
    .select('*, assigned_user:assigned_to(id,email,role), creator:created_by(id,email,role)')
    .order('created_at', { ascending: false });

  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }
  if (filters.status) query = query.eq('status', filters.status);
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.propertyType) query = query.eq('property_type', filters.propertyType);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getLeadById(id) {
  const { data, error } = await supabase
    .from('leads')
    .select('*, assigned_user:assigned_to(id,email,role), creator:created_by(id,email,role)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function createLead(payload) {
  const { data, error } = await supabase.from('leads').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateLead(id, payload) {
  const { data, error } = await supabase.from('leads').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function createLeadNote(payload) {
  const { data, error } = await supabase.from('lead_notes').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function createLeadHistory(payload) {
  const { data, error } = await supabase.from('lead_history').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function getLeadTimeline(leadId) {
  const [{ data: notes, error: notesError }, { data: history, error: historyError }] = await Promise.all([
    supabase.from('lead_notes').select('*, author:created_by(id,email,role)').eq('lead_id', leadId).order('created_at', { ascending: false }),
    supabase.from('lead_history').select('*, author:created_by(id,email,role)').eq('lead_id', leadId).order('created_at', { ascending: false }),
  ]);

  if (notesError) throw notesError;
  if (historyError) throw historyError;

  return {
    notes: notes || [],
    history: history || [],
  };
}

export async function checkLeadDuplicates(rows) {
  const phones = [...new Set(rows.map((row) => String(row.phone || '').trim()).filter(Boolean))];
  const emails = [...new Set(rows.map((row) => String(row.email || '').trim().toLowerCase()).filter(Boolean))];

  if (!phones.length && !emails.length) {
    return [];
  }

  const clauses = [];
  if (phones.length) clauses.push(`phone.in.(${phones.map((value) => `"${value}"`).join(',')})`);
  if (emails.length) clauses.push(`email.in.(${emails.map((value) => `"${value}"`).join(',')})`);

  const { data, error } = await supabase.from('leads').select('id,name,phone,email').or(clauses.join(','));
  if (error) throw error;
  return data || [];
}

export async function parseLeadUploadFile(file) {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.csv')) {
    const Papa = (await import('papaparse')).default;
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete(results) {
          resolve((results.data || []).map(normalizeRawRow));
        },
        error(error) {
          reject(error);
        },
      });
    });
  }

  if (fileName.endsWith('.xlsx')) {
    const XLSX = await import('xlsx');
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
    return data.map(normalizeRawRow);
  }

  throw new Error('Unsupported file type. Upload a CSV or XLSX file.');
}

function normalizeRawRow(row) {
  return Object.fromEntries(
    Object.entries(row || {}).map(([key, value]) => [
      String(key || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_'),
      typeof value === 'string' ? value.trim() : value,
    ]),
  );
}

export function buildLeadPayload(values, { createdBy, confidential }) {
  return {
    name: values.name,
    phone: values.phone,
    email: values.email || null,
    source: values.source || LEAD_SOURCES.MANUAL,
    status: 'new',
    category: values.lead_type || 'buy',
    lead_category: values.lead_priority || 'normal',
    property_type: values.property_type || 'apartment',
    created_by: createdBy,
    is_confidential: Boolean(confidential),
    assigned_to: values.assigned_to || null,
    booking_value: values.budget ? Number(values.budget) : values.booking_value ? Number(values.booking_value) : null,
    follow_up_date: values.follow_up_date || null,
    location: values.location || null,
  };
}

export function prepareImportedLeads(rows, columnMap, { createdBy, confidential }) {
  const validRows = [];
  const invalidRows = [];

  rows.forEach((row, index) => {
    const mapped = {
      name: pickMappedValue(row, columnMap.name),
      phone: pickMappedValue(row, columnMap.phone),
      email: pickMappedValue(row, columnMap.email),
      property_type: pickMappedValue(row, columnMap.property_type) || 'apartment',
      lead_priority: normalizePriority(pickMappedValue(row, columnMap.lead_priority)),
      source: pickMappedValue(row, columnMap.source) || LEAD_SOURCES.BULK_UPLOAD,
      notes: pickMappedValue(row, columnMap.notes),
      budget: pickMappedValue(row, columnMap.budget),
      location: pickMappedValue(row, columnMap.location),
      follow_up_date: pickMappedValue(row, columnMap.follow_up_date),
      lead_type: pickMappedValue(row, columnMap.lead_type) || 'buy',
    };

    if (!mapped.name || !mapped.phone) {
      invalidRows.push({ rowNumber: index + 2, reason: 'Name and phone are required.', raw: row });
      return;
    }

    validRows.push({
      rowNumber: index + 2,
      note: mapped.notes,
      raw: row,
      payload: buildLeadPayload(mapped, { createdBy, confidential }),
    });
  });

  return { validRows, invalidRows };
}

function pickMappedValue(row, columnName) {
  if (!columnName) return '';
  const value = row[columnName];
  return typeof value === 'string' ? value.trim() : value;
}

function normalizePriority(value) {
  return String(value || '')
    .trim()
    .toLowerCase() === 'hot'
    ? 'hot'
    : 'normal';
}

export async function bulkInsertLeads(entries, { confidential, createdBy }) {
  const payload = entries.map((entry) => ({
    ...entry.payload,
    created_by: createdBy,
    is_confidential: Boolean(confidential),
  }));

  if (!payload.length) {
    throw new Error('No valid rows to insert.');
  }

  const { data, error } = await supabase.from('leads').insert(payload).select();
  if (error) throw error;

  const notePayload = data
    .map((lead, index) => {
      const note = entries[index]?.note;
      if (!note) return null;

      return {
        lead_id: lead.id,
        note,
        created_by: createdBy,
      };
    })
    .filter(Boolean);

  if (notePayload.length) {
    const { error: notesError } = await supabase.from('lead_notes').insert(notePayload);
    if (notesError) throw notesError;
  }

  return data || [];
}
