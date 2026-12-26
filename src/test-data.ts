// Demo account of the local bookshop. Not a real credential.
export const user = { email: 'reader@example.com', password: 'demo-password' };

export const books = {
  patientTester: { id: 1, title: 'The Patient Tester', price: 1250 },
  flakyNights: { id: 2, title: 'Flaky Nights', price: 2500 },
  contracts: { id: 4, title: 'Contracts Between Services', price: 3200 },
} as const;
