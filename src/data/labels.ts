export const incidentStatuses = {
  open: 'Abierta',
  'in-progress': 'En curso',
  resolved: 'Resuelta',
};

export const incidentPriorities = { normal: 'Normal', high: 'Alta' };
export const postCategories = { event: 'Evento', 'lost-and-found': 'Objetos perdidos', general: 'General' };
export const documentCategories = { rules: 'Normas', bylaws: 'Estatutos', other: 'Otros' };
export const eventCategories = {
  maintenance: 'Mantenimiento',
  'community-event': 'Evento vecinal',
  'contract-expiration': 'Vencimiento de contrato',
};

export const calendarCategories = {
  ...eventCategories,
  meeting: 'Junta',
  'poll-deadline': 'Fin de encuesta',
  reservation: 'Reserva',
};

export const tenantStatuses = { invited: 'Invitación pendiente', active: 'Activo' };
export const receiptStatuses = { paid: 'Cobrado', pending: 'Pendiente', returned: 'Devuelto' };
export const movementCategories = {
  fees: 'Cuotas',
  maintenance: 'Mantenimiento',
  utilities: 'Suministros',
  insurance: 'Seguros',
  cleaning: 'Limpieza',
  refunds: 'Devoluciones',
};
