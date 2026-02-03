'use client';

export interface Registration {
  dni: string;
  shift: 'start' | 'end';
  photo: string;
  location: {
    latitude: number;
    longitude: number;
  };
  createdAt?: string;
}

export const saveRegistration = async (
  registration: Omit<Registration, 'createdAt'>
) => {
  // TODO: Reemplace esta URL con la de su API.
  const API_ENDPOINT = 'https://your-api-endpoint.com/registrations';

  const registrationWithTimestamp = {
    ...registration,
    createdAt: new Date().toISOString(),
  };

  return fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(registrationWithTimestamp),
  });
};
