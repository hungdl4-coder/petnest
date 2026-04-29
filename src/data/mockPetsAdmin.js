export const MOCK_PETS_ADMIN = [
  {
    id: 1, name: 'Mochi', species: 'Chó', breed: 'Corgi', age: 2, weight: 8.5,
    ownerId: 2, ownerName: 'Nguyễn Văn A',
    vaccineStatus: 'valid', nextVaccineDate: '2024-10-01',
    weightHistory: [
      { date: '2024-01-01', weight: 7.2 },
      { date: '2024-02-01', weight: 7.8 },
      { date: '2024-03-01', weight: 8.1 },
      { date: '2024-04-01', weight: 8.5 },
    ],
    vaccineHistory: [
      { date: '2024-04-01', vaccine: 'Dại', doctor: 'BS. Minh' },
      { date: '2023-10-01', vaccine: 'Cúm chó', doctor: 'BS. Lan' },
    ],
    medicalHistory: [
      { date: '2024-03-15', symptoms: 'Biếng ăn', result: 'Viêm dạ dày nhẹ', prescription: 'Amoxicillin 5 ngày' },
    ],
  },
  {
    id: 2, name: 'Buddy', species: 'Chó', breed: 'Golden', age: 4, weight: 28,
    ownerId: 2, ownerName: 'Nguyễn Văn A',
    vaccineStatus: 'expiring', nextVaccineDate: '2024-05-10',
    weightHistory: [
      { date: '2024-01-01', weight: 25 },
      { date: '2024-02-01', weight: 26.5 },
      { date: '2024-03-01', weight: 27.2 },
      { date: '2024-04-01', weight: 28 },
    ],
    vaccineHistory: [
      { date: '2023-05-10', vaccine: 'Dại', doctor: 'BS. Minh' },
    ],
    medicalHistory: [],
  },
  {
    id: 3, name: 'Bống', species: 'Chó', breed: 'Poodle', age: 1, weight: 4.2,
    ownerId: 3, ownerName: 'Trần Thị B',
    vaccineStatus: 'valid', nextVaccineDate: '2024-12-01',
    weightHistory: [
      { date: '2024-02-01', weight: 3.5 },
      { date: '2024-03-01', weight: 3.8 },
      { date: '2024-04-01', weight: 4.2 },
    ],
    vaccineHistory: [
      { date: '2023-12-01', vaccine: 'Dại + Cúm chó', doctor: 'BS. Lan' },
    ],
    medicalHistory: [
      { date: '2024-04-10', symptoms: 'Ho', result: 'Viêm họng', prescription: 'Kháng sinh 3 ngày' },
    ],
  },
  {
    id: 4, name: 'Kiko', species: 'Mèo', breed: 'Maine Coon', age: 3, weight: 6.1,
    ownerId: 5, ownerName: 'Phạm Thị D',
    vaccineStatus: 'expired', nextVaccineDate: '2024-01-01',
    weightHistory: [
      { date: '2024-01-01', weight: 5.8 },
      { date: '2024-03-01', weight: 6.1 },
    ],
    vaccineHistory: [
      { date: '2023-01-01', vaccine: 'Dại mèo', doctor: 'BS. Tuấn' },
    ],
    medicalHistory: [],
  },
]
