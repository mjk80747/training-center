export const instituteName = import.meta.env.VITE_INSTITUTE_NAME || 'KSR IT SOLUTIONS';

export const instituteContact = {
  phone: '+91 9550579055',
  email: 'ksr95505@gmail.com',
  address: 'Srinivasapuram, Tiruchanoor Road, Tirupati',
  mapsUrl: 'https://maps.google.com/maps?q=13.6174048%2C79.4312607&z=17&hl=en',
  mapEmbedUrl: 'https://maps.google.com/maps?q=13.6174048%2C79.4312607&z=17&hl=en&output=embed',
} as const;

export const whatsappContactUrl = `https://wa.me/${instituteContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Hi, I would like information about your practical IT courses and class schedules.',
)}`;
