import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/forms/FormField';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createAppointment } from '../../services/appointmentService';
import { validateAppointment } from '../../utils/validation';

const initialValues = {
  name: '',
  phone: '',
  email: '',
  date: '',
  message: '',
};

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function updateValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateAppointment(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await createAppointment({ ...values, user_id: user?.id || null });
      setValues(initialValues);
      notify({ title: 'Appointment received', message: 'Your request has been recorded as a new lead.' });
    } catch (error) {
      notify({ title: 'Submission failed', message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <div className="container form-page">
        <PageHeader
          eyebrow="Book Appointment"
          title="Request a callback or site visit"
          description="Share your contact details and preferred date. The request is saved as a high-priority appointment lead."
        />

        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <FormField label="Name" error={errors.name}>
              <input className="input" value={values.name} onChange={(event) => updateValue('name', event.target.value)} />
            </FormField>
            <FormField label="Phone" error={errors.phone}>
              <input className="input" value={values.phone} onChange={(event) => updateValue('phone', event.target.value)} />
            </FormField>
            <FormField label="Email" error={errors.email}>
              <input className="input" type="email" value={values.email} onChange={(event) => updateValue('email', event.target.value)} />
            </FormField>
            <FormField label="Preferred Date" error={errors.date}>
              <input className="input" type="date" value={values.date} onChange={(event) => updateValue('date', event.target.value)} />
            </FormField>
            <div className="span-full">
              <FormField label="Message">
                <textarea className="input textarea" value={values.message} onChange={(event) => updateValue('message', event.target.value)} />
              </FormField>
            </div>
          </div>
          <button className="btn btn-primary" disabled={submitting} type="submit">
            {submitting ? 'Submitting...' : 'Submit Appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}
