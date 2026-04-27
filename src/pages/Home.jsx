import Hero from '../components/home/Hero'
import ServicesHighlight from '../components/home/ServicesHighlight'
import CameraTeaser from '../components/home/CameraTeaser'
import ShopHighlights from '../components/home/ShopHighlights'
import Testimonials from '../components/home/Testimonials'

export default function Home() {
  return (
    <>
      <Hero />
      <ServicesHighlight />
      <CameraTeaser />
      <ShopHighlights />
      <Testimonials />
    </>
  )
}
