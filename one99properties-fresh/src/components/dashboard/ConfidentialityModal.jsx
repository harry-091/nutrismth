export default function ConfidentialityModal({ title, description, onSelect, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card confidentiality-modal">
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Confidentiality</p>
            <h3>{title}</h3>
          </div>
        </div>
        <p className="card-copy">{description}</p>

        <div className="confidentiality-options">
          <button type="button" className="confidentiality-option" onClick={() => onSelect(true)}>
            <span className="confidentiality-pill confidentiality-pill-private">Private</span>
            <strong>Yes, keep it confidential</strong>
            <p>The lead still stays attached to your account, but it will carry a confidentiality flag for internal handling.</p>
          </button>

          <button type="button" className="confidentiality-option" onClick={() => onSelect(false)}>
            <span className="confidentiality-pill confidentiality-pill-open">Visible</span>
            <strong>No, attach my user account</strong>
            <p>The lead stays attached to your account with no confidentiality flag applied.</p>
          </button>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
