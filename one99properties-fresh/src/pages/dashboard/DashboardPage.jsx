import { useEffect, useState } from 'react';
import MetricCard from '../../components/dashboard/MetricCard';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { getDashboardMetrics } from '../../services/leadService';
import { roleLabel } from '../../utils/formatters';

export default function DashboardPage() {
  const { profile } = useAuth();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await getDashboardMetrics();
      setMetrics(data);
    }

    load();
  }, []);

  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Dashboard"
        title="Operational overview"
        description={`${profile?.email} · ${roleLabel(profile?.role)}`}
      />

      <div className="metric-grid">
        <MetricCard title="Total Leads" value={metrics?.total_leads || 0} detail="All visible leads" />
        <MetricCard title="Hot Leads" value={metrics?.hot_leads || 0} detail="Requires active manager attention" tone="hot" />
        <MetricCard title="Converted" value={metrics?.converted_leads || 0} detail="Moved to conversion" tone="success" />
        <MetricCard title="Follow-ups" value={metrics?.follow_ups || 0} detail="Scheduled next actions" tone="warning" />
        <MetricCard title="Booked" value={metrics?.booked_leads || 0} detail="Marked as booked by manager/admin" tone="booked" />
      </div>

      <div className="dashboard-callout">
        <h3>Role-based workflow</h3>
        <p>
          Channel partners can work their own leads, staff can update notes and status, managers can handle hot leads
          and bookings, and admin controls user access.
        </p>
      </div>
    </section>
  );
}
