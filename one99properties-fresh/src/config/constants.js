export const APP_NAME = 'One99Properties';

export const BUSINESS_CONTACT = {
  phoneDisplay: '+91 98201 71919',
  phoneHref: '+919820171919',
  email: 'one99Properties@gmail.com',
  offices: [
    {
      label: 'One99property',
      address: 'Shop no 14, Gaurav residency, Beverly park, kanakia, mira road east, thane-401107',
    },
    {
      label: 'Branch',
      address: 'G-1, Chadha premises Chs ltd, ground floor, teli gully cross road, Andheri east, mumbai- 400069',
    },
  ],
};

export const USER_ROLES = {
  CHANNEL_PARTNER: 'channel_partner',
  STAFF: 'staff',
  MANAGER: 'manager',
  ADMIN: 'admin',
  RENTAL_TEAM: 'rental_team',
  CUSTOMER: 'customer',
};

export const INTERNAL_ROLES = [
  USER_ROLES.CHANNEL_PARTNER,
  USER_ROLES.STAFF,
  USER_ROLES.MANAGER,
  USER_ROLES.ADMIN,
  USER_ROLES.RENTAL_TEAM,
];

export const LEAD_STATUS = [
  'new',
  'in_progress',
  'follow_up',
  'converted',
  'dropped',
  'hot_lead',
  'booked',
];

export const LEAD_CATEGORY = ['buy', 'sell', 'rental', 'commercial', 'owner_listing', 'appointment'];
export const LEAD_PRIORITY = ['normal', 'hot'];
export const LEAD_SOURCES = {
  MANUAL: 'manual',
  BULK_UPLOAD: 'bulk_upload',
  APPOINTMENT: 'appointment',
  PROPERTY_LISTING: 'property_listing',
};

export const PROPERTY_TYPES = ['apartment', 'villa', 'plot', 'commercial', 'office', 'warehouse'];

export const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  follow_up: 'Follow Up',
  converted: 'Converted',
  dropped: 'Dropped',
  hot_lead: 'Hot Lead',
  booked: 'Booked',
};

export const ROLE_LABELS = {
  channel_partner: 'Channel Partner',
  staff: 'Staff',
  manager: 'Manager',
  admin: 'Admin',
  rental_team: 'Rental Team',
  customer: 'Customer',
};
