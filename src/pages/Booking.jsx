import { useTranslation } from 'react-i18next'
import SectionTitle from '../components/ui/SectionTitle'
import BookingForm from '../components/booking/BookingForm'

export default function Booking() {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle
        label={t('booking_page.label')}
        title={t('booking_page.title')}
        subtitle={t('booking_page.subtitle')}
        center
      />
      <BookingForm />
    </div>
  )
}
