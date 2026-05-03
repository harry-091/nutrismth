import { useEffect, useState } from 'react';
import MetricCard from '../../components/dashboard/MetricCard';
import PageHeader from '../../components/common/PageHeader';
import { getReportsSnapshot } from '../../services/reportService';
import { formatCurrency } from '../../utils/formatters';

export default function ReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await getReportsSnapshot();
      setReport(data);
    }

    load();
  }, []);

  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Reports"
        title="Lead and revenue snapshot"
        description="These numbers come from Supabase SQL functions so the dashboard stays simple and auditable."
      />

      <div className="metric-grid">
        <MetricCard title="New Leads" value={report?.new_leads || 0} detail="Current intake" />
        <MetricCard title="Rental Leads" value={report?.rental_leads || 0} detail="Handled by rental team" />
        <MetricCard title="Open Follow-ups" value={report?.open_follow_ups || 0} detail="Leads waiting for action" tone="warning" />
        <MetricCard title="Booked Value" value={formatCurrency(report?.booked_value || 0)} detail="Total booked pipeline" tone="booked" />
      </div>
    </section>
  );
}
