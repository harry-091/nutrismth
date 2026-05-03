import { useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import ConfidentialityModal from '../../components/dashboard/ConfidentialityModal';
import CsvUploadCard from '../../components/dashboard/CsvUploadCard';
import LeadFilters from '../../components/dashboard/LeadFilters';
import LeadFormDrawer from '../../components/dashboard/LeadFormDrawer';
import LeadUploadReviewModal from '../../components/dashboard/LeadUploadReviewModal';
import LeadTable from '../../components/dashboard/LeadTable';
import { LEAD_SOURCES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getAssignableUsers } from '../../services/authService';
import {
  bulkInsertLeads,
  buildLeadPayload,
  checkLeadDuplicates,
  createLead,
  createLeadNote,
  getLeads,
  parseLeadUploadFile,
  prepareImportedLeads,
} from '../../services/leadService';
import { validateLead } from '../../utils/validation';

const initialLead = {
  name: '',
  phone: '',
  email: '',
  source: LEAD_SOURCES.MANUAL,
  lead_priority: 'normal',
  lead_type: 'buy',
  property_type: 'apartment',
  assigned_to: '',
  notes: '',
  budget: '',
  location: '',
  follow_up_date: '',
};

const initialColumnMap = {
  name: 'name',
  phone: 'phone',
  email: 'email',
  property_type: 'property_type',
  lead_priority: 'category',
  source: 'source',
  notes: 'notes',
  budget: 'budget',
  location: 'location',
  follow_up_date: 'follow_up_date',
  lead_type: 'lead_type',
};

export default function LeadsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [filters, setFilters] = useState({ search: '', status: '', category: '', propertyType: '' });
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [values, setValues] = useState(initialLead);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [createFlow, setCreateFlow] = useState({ stage: 'idle', confidential: null });
  const [uploadFlow, setUploadFlow] = useState({
    stage: 'idle',
    fileName: '',
    rows: [],
    columns: [],
    columnMap: initialColumnMap,
    invalidRows: [],
    duplicateRows: [],
    preparedRows: [],
  });

  async function loadLeads(activeFilters = filters) {
    setLoading(true);
    try {
      const data = await getLeads(activeFilters);
      setLeads(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function bootstrap() {
      const [leadData, userData] = await Promise.all([getLeads(filters), getAssignableUsers()]);
      setLeads(leadData);
      setUsers(userData);
      setLoading(false);
    }

    bootstrap();
  }, []);

  function changeFilter(name, value) {
    const nextFilters = { ...filters, [name]: value };
    setFilters(nextFilters);
    loadLeads(nextFilters);
  }

  function changeValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function resetCreateFlow() {
    setCreateFlow({ stage: 'idle', confidential: null });
    setValues(initialLead);
    setErrors({});
  }

  async function handleCreate(event) {
    event.preventDefault();
    const nextErrors = validateLead(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const lead = await createLead(buildLeadPayload(values, { createdBy: user.id, confidential: createFlow.confidential }));
      if (values.notes.trim()) {
        await createLeadNote({
          lead_id: lead.id,
          note: values.notes.trim(),
          created_by: user.id,
        });
      }
      await loadLeads();
      notify({ title: 'Lead created', message: 'The lead desk has been updated.' });
      resetCreateFlow();
    } catch (error) {
      notify({ title: 'Could not create lead', message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  function openCreateFlow() {
    setCreateFlow({ stage: 'confidentiality', confidential: null });
  }

  async function handleUploadSelect(file) {
    setUploading(true);
    try {
      const rows = await parseLeadUploadFile(file);
      const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
      setUploadFlow({
        stage: 'review',
        fileName: file.name,
        rows,
        columns,
        columnMap: {
          ...initialColumnMap,
          lead_priority: columns.includes('lead_priority') ? 'lead_priority' : initialColumnMap.lead_priority,
          lead_type: columns.includes('lead_type') ? 'lead_type' : columns.includes('category') ? 'category' : initialColumnMap.lead_type,
        },
        invalidRows: [],
        duplicateRows: [],
        preparedRows: [],
      });
    } catch (error) {
      notify({ title: 'Upload failed', message: error.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  function resetUploadFlow() {
    setUploadFlow({
      stage: 'idle',
      fileName: '',
      rows: [],
      columns: [],
      columnMap: initialColumnMap,
      invalidRows: [],
      duplicateRows: [],
      preparedRows: [],
    });
  }

  function updateColumnMap(key, value) {
    setUploadFlow((current) => ({
      ...current,
      columnMap: {
        ...current.columnMap,
        [key]: value,
      },
    }));
  }

  async function proceedUploadReview() {
    const prepared = uploadFlow.rows.map((row, index) => ({
      rowNumber: index + 2,
      name: uploadFlow.columnMap.name ? row[uploadFlow.columnMap.name] : '',
      phone: uploadFlow.columnMap.phone ? row[uploadFlow.columnMap.phone] : '',
      email: uploadFlow.columnMap.email ? row[uploadFlow.columnMap.email] : '',
      source: uploadFlow.columnMap.source ? row[uploadFlow.columnMap.source] : '',
      lead_priority: uploadFlow.columnMap.lead_priority ? row[uploadFlow.columnMap.lead_priority] : '',
    }));

    const { validRows, invalidRows } = prepareImportedLeads(uploadFlow.rows, uploadFlow.columnMap, {
      createdBy: user.id,
      confidential: false,
    });

    const duplicates = await checkLeadDuplicates(validRows.map((entry) => entry.payload));
    const duplicateRows = validRows.filter((entry) =>
      duplicates.some((item) => item.phone === entry.payload.phone || (item.email && item.email === entry.payload.email)),
    );

    setUploadFlow((current) => ({
      ...current,
      stage: 'confidentiality',
      invalidRows,
      duplicateRows,
      preparedRows: prepared.map((row) => ({
        ...row,
        isInvalid: invalidRows.some((item) => item.rowNumber === row.rowNumber),
        isDuplicate: duplicateRows.some((item) => item.rowNumber === row.rowNumber),
      })),
    }));
  }

  async function confirmUpload(confidential) {
    setUploading(true);
    try {
      const { validRows, invalidRows } = prepareImportedLeads(uploadFlow.rows, uploadFlow.columnMap, {
        createdBy: user.id,
        confidential,
      });
      const duplicates = await checkLeadDuplicates(validRows.map((entry) => entry.payload));
      const duplicateRowNumbers = new Set(
        validRows
          .filter((entry) =>
            duplicates.some((item) => item.phone === entry.payload.phone || (item.email && item.email === entry.payload.email)),
          )
          .map((entry) => entry.rowNumber),
      );
      const filteredRows = validRows.filter((entry) => !duplicateRowNumbers.has(entry.rowNumber));

      await bulkInsertLeads(filteredRows, { confidential, createdBy: user.id });
      await loadLeads();

      const skippedCount = invalidRows.length + duplicateRowNumbers.size;
      notify({
        title: 'Leads uploaded',
        message: skippedCount
          ? `${filteredRows.length} inserted. ${skippedCount} rows were skipped due to invalid data or duplicates.`
          : `${filteredRows.length} leads inserted successfully.`,
      });
      resetUploadFlow();
    } catch (error) {
      notify({ title: 'Bulk import failed', message: error.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Lead Desk"
        title="Lead management"
        description="Create, import, filter, and review every lead in a single operational queue."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={openCreateFlow}>
              Add New Lead
            </button>
          </>
        }
      />

      <LeadFilters filters={filters} onChange={changeFilter} />

      <div className="dashboard-grid">
        <div>
          {loading ? <div className="screen-state">Loading leads...</div> : null}
          {!loading && leads.length ? (
            <LeadTable leads={leads} />
          ) : !loading ? (
            <EmptyState title="No leads found" description="Try adjusting filters or adding a new lead." />
          ) : null}
        </div>
        <div className="dashboard-stack">
          <CsvUploadCard onUpload={handleUploadSelect} uploading={uploading} />
        </div>
      </div>

      {createFlow.stage === 'confidentiality' ? (
        <ConfidentialityModal
          title="Keep your identity confidential?"
          description="Choose whether this lead should store your user identity as creator."
          onSelect={(confidential) => setCreateFlow({ stage: 'form', confidential })}
          onClose={resetCreateFlow}
        />
      ) : null}

      {createFlow.stage === 'form' ? (
        <div className="modal-backdrop" role="presentation">
          <LeadFormDrawer
            values={values}
            errors={errors}
            users={users}
            onChange={changeValue}
            onSubmit={handleCreate}
            submitting={submitting}
            onClose={resetCreateFlow}
          />
        </div>
      ) : null}

      {uploadFlow.stage === 'review' ? (
        <LeadUploadReviewModal
          fileName={uploadFlow.fileName}
          columns={uploadFlow.columns}
          columnMap={uploadFlow.columnMap}
          previewRows={uploadFlow.preparedRows.length ? uploadFlow.preparedRows : uploadFlow.rows.map((row, index) => ({ rowNumber: index + 2, ...row }))}
          invalidRows={uploadFlow.invalidRows}
          duplicateRows={uploadFlow.duplicateRows}
          onChangeMap={updateColumnMap}
          onContinue={proceedUploadReview}
          onClose={resetUploadFlow}
          uploading={uploading}
        />
      ) : null}

      {uploadFlow.stage === 'confidentiality' ? (
        <>
          <LeadUploadReviewModal
          fileName={uploadFlow.fileName}
          columns={uploadFlow.columns}
          columnMap={uploadFlow.columnMap}
          previewRows={uploadFlow.preparedRows}
            invalidRows={uploadFlow.invalidRows}
            duplicateRows={uploadFlow.duplicateRows}
            onChangeMap={updateColumnMap}
            onContinue={() => {}}
            onClose={resetUploadFlow}
            uploading={false}
            showContinue={false}
          />
          <ConfidentialityModal
            title="Keep your identity confidential?"
            description="This choice will be applied to all uploaded leads in the batch."
            onSelect={confirmUpload}
            onClose={resetUploadFlow}
          />
        </>
      ) : null}
    </section>
  );
}
