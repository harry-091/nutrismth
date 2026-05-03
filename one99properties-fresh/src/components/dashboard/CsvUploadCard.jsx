export default function CsvUploadCard({ onUpload, uploading }) {
  return (
    <div className="drawer-card">
      <div className="drawer-header">
        <div>
          <p className="eyebrow">Upload Leads</p>
          <h3>Bulk lead import</h3>
        </div>
      </div>
      <p className="card-copy">
        Accepts `.csv` and `.xlsx`. Upload the file, review the preview table, map columns if needed, and apply one
        confidentiality choice to the entire batch.
      </p>
      <input
        className="input"
        type="file"
        accept=".csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        disabled={uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onUpload(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
