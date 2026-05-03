export function isRequired(value) {
  return value !== null && value !== undefined && String(value).trim().length > 0;
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isPhone(value) {
  return /^[0-9+\-\s()]{8,18}$/.test(value);
}

export function validateAppointment(values) {
  const errors = {};
  if (!isRequired(values.name)) errors.name = 'Name is required.';
  if (!isPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
  if (!isEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!isRequired(values.date)) errors.date = 'Preferred date is required.';
  return errors;
}

export function validateProperty(values, files) {
  const errors = {};
  if (!isRequired(values.title)) errors.title = 'Title is required.';
  if (!isRequired(values.description)) errors.description = 'Description is required.';
  if (!isRequired(values.location)) errors.location = 'Location is required.';
  if (!isRequired(values.type)) errors.type = 'Property type is required.';
  if (!isRequired(values.price) || Number(values.price) <= 0) errors.price = 'Enter a valid price.';
  if (!files.length) errors.images = 'Add at least one property image.';
  return errors;
}

export function validateLead(values) {
  const errors = {};
  if (!isRequired(values.name)) errors.name = 'Lead name is required.';
  if (!isPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
  if (values.email && !isEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!isRequired(values.property_type)) errors.property_type = 'Property type is required.';
  return errors;
}
