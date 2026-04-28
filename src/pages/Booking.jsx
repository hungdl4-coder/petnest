import SectionTitle from '../components/ui/SectionTitle'
import BookingForm from '../components/booking/BookingForm'

export default function Booking() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label="Đặt lịch" title="Đặt lịch dịch vụ" subtitle="Chọn dịch vụ, thời gian phù hợp — chúng tôi lo phần còn lại." center />
      <BookingForm />
    </div>
  )
}
