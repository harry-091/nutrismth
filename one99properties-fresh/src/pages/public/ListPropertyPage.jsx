import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/forms/FormField';
import { PROPERTY_TYPES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createPropertySubmission, uploadPropertyImages } from '../../services/propertyService';
import { validateProperty } from '../../utils/validation';

const initialValues = {
  title: '',
  description: '',
  price: '',
  location: '',
  type: '',
};

export default function ListPropertyPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [values, setValues] = useState(initialValues);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const previews = useMemo(
    () => files.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(
    () => () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    },
    [previews],
  );

  function updateValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateProperty(values, files);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const imageUrls = await uploadPropertyImages(files);
      await createPropertySubmission({
        user_id: user?.id || null,
        title: values.title,
        description: values.description,
        price: Number(values.price),
        location: values.location,
        type: values.type,
        images: imageUrls,
      });
      setValues(initialValues);
      setFiles([]);
      notify({ title: 'Property submitted', message: 'Your listing has been captured for review.' });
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
          eyebrow="List Property"
          title="Submit a property for sale or rental review"
          description="Public users and logged-in owners can submit inventory. Images are stored in Supabase Storage."
        />

        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <FormField label="Title" error={errors.title}>
              <input className="input" value={values.title} onChange={(event) => updateValue('title', event.target.value)} />
            </FormField>
            <FormField label="Location" error={errors.location}>
              <input className="input" value={values.location} onChange={(event) => updateValue('location', event.target.value)} />
            </FormField>
            <FormField label="Price" error={errors.price}>
              <input className="input" type="number" value={values.price} onChange={(event) => updateValue('price', event.target.value)} />
            </FormField>
            <FormField label="Property Type" error={errors.type}>
              <select className="input" value={values.type} onChange={(event) => updateValue('type', event.target.value)}>
                <option value="">Select property type</option>
                {PROPERTY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="span-full">
              <FormField label="Description" error={errors.description}>
                <textarea
                  className="input textarea"
                  value={values.description}
                  onChange={(event) => updateValue('description', event.target.value)}
                />
              </FormField>
            </div>
            <div className="span-full">
              <FormField label="Images" error={errors.images}>
                <input className="input" type="file" accept="image/*" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
              </FormField>
              {previews.length ? (
                <div className="preview-grid">
                  {previews.map((preview) => (
                    <img key={preview.url} src={preview.url} alt={preview.name} className="preview-image" />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <button className="btn btn-primary" disabled={submitting} type="submit">
            {submitting ? 'Uploading...' : 'Submit Property'}
          </button>
        </form>
      </div>
    </section>
  );
}
