import PageHeader from '../../components/common/PageHeader';

const rows = [
  ['Channel Partner', 'Own leads, manual lead creation, notes, follow-ups'],
  ['Staff', 'Assigned leads, status updates, notes, hot lead forwarding'],
  ['Manager', 'Lead assignment, hot leads, booked updates, reports'],
  ['Admin', 'Full system access, user management, reports, assignments'],
  ['Rental Team', 'Rental leads, appointments, rental pipeline updates'],
];

export default function AccessMatrixPage() {
  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Access Matrix"
        title="Role coverage"
        description="Reference view for what each internal role is expected to handle."
      />

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Coverage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([role, coverage]) => (
              <tr key={role}>
                <td>{role}</td>
                <td>{coverage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
