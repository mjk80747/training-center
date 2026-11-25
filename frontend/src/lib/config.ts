export const instituteName = import.meta.env.VITE_INSTITUTE_NAME || 'KSR IT SOLUTIONS';

export const instituteContact = {
  phone: '+91 9550579055',
  email: 'ksr95505@gmail.com',
  address: 'Srinivasapuram, Tiruchanoor Road, Tirupati',
  mapsUrl: 'https://maps.app.goo.gl/Q5MiMAt6iiJHxV8U6?g_st=aw',
} as const;

export const whatsappContactUrl = `https://wa.me/${instituteContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Hi, I would like information about your practical IT courses and class schedules.',
)}`;
