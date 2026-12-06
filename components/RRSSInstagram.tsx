import { useEffect } from 'react'
import { initRRSSInstagram } from './rrss-instagram.js'
import './rrss-instagram.css'

export default function RRSSInstagram() {
  useEffect(() => initRRSSInstagram(), [])

  return (
    <section className="rrss-ig" aria-labelledby="rrss-ig-title">
      <header>
        <p className="rrss-ig__kicker">Portfolio · Social media</p>
        <h2 className="rrss-ig__title" id="rrss-ig-title">RRSS</h2>
        <p className="rrss-ig__sub">Piezas de diseño para redes sociales</p>
      </header>

      <div className="rrss-ig__stage">
        <div className="ig-phone" id="igPhone">
          <div className="ig-phone__notch" aria-hidden="true" />
          <div className="ig-screen" id="igScreen" />
        </div>
      </div>
    </section>
  )
}
