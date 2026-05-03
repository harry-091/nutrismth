import FormField from '../forms/FormField';

const columnOptions = [
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'property_type', label: 'Property Type' },
  { key: 'lead_priority', label: 'Category (normal/hot)' },
  { key: 'source', label: 'Source' },
  { key: 'notes', label: 'Notes' },
  { key: 'budget', label: 'Budget' },
  { key: 'location', label: 'Location' },
  { key: 'follow_up_date', label: 'Follow-up Date' },
  { key: 'lead_type', label: 'Lead Type' },
];

export default function LeadUploadReviewModal({
  fileName,
  columns,
  columnMap,
  previewRows,
  invalidRows,
  duplicateRows,
  onChangeMap,
  onContinue,
  onClose,
  uploading,
  continueLabel = 'Continue',
  showContinue = true,
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card modal-card-wide">
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Upload Leads</p>
            <h3>{fileName}</h3>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="upload-layout">
          <div className="upload-mapping">
            {columnOptions.map((option) => (
              <FormField key={option.key} label={option.label}>
                <select className="input" value={columnMap[option.key] || ''} onChange={(event) => onChangeMap(option.key, event.target.value)}>
                  <option value="">Not mapped</option>
                  {columns.map((column) => (
                    <option key={column} value={column}>
                      {column}
                    </option>
                  ))}
                </select>
              </FormField>
            ))}
          </div>

          <div className="upload-preview">
            <div className="upload-summary">
              <p>{previewRows.length} rows ready for review</p>
              <p>{invalidRows.length} invalid rows will be skipped</p>
              <p>{duplicateRows.length} possible duplicates flagged</p>
            </div>
            <div className="table-card">
              <table className="data-table compact-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Source</th>
                    <th>Priority</th>
                    <th>Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.slice(0, 10).map((row) => (
                    <tr key={row.rowNumber}>
                      <td>{row.rowNumber}</td>
                      <td>{row.name || '-'}</td>
                      <td>{row.phone || '-'}</td>
                      <td>{row.email || '-'}</td>
                      <td>{row.source || '-'}</td>
                      <td>{row.lead_priority || '-'}</td>
                      <td>{row.isDuplicate ? 'Possible duplicate' : row.isInvalid ? 'Invalid' : 'Ready'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-actions">
              {showContinue ? (
                <button type="button" className="btn btn-primary" disabled={uploading} onClick={onContinue}>
                  {continueLabel}
                </button>
              ) : null}
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
