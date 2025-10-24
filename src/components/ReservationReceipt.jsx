import React, { useRef } from 'react'
import formatDate from '../utils/formatDate'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export default function ReservationReceipt({ reservation }){
  if(!reservation) return null

  const trip = reservation.trip || {}
  const busInfo = trip.bus ? trip.bus.plate : (trip.busId || '-')
  const departAt = trip.departAt ? formatDate(trip.departAt) : '-'
  const price = trip.price != null ? Number(trip.price).toFixed(2) : '-'

  const receiptRef = useRef(null)

  // Print option removed — we keep only PDF download to avoid popup/print blockers

  async function downloadPdf(){
    if(!receiptRef.current) return alert('No hay contenido para generar PDF')
    try{
      const el = receiptRef.current
      // Use white background
      const canvas = await html2canvas(el, { backgroundColor: '#ffffff', scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const imgProps = pdf.getImageProperties(imgData)
      const imgWidth = pageWidth - 40 // margin
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width
      pdf.addImage(imgData, 'PNG', 20, 20, imgWidth, imgHeight)
      pdf.save(`reserva-${reservation.id}.pdf`)
    } catch(e){
      console.error('PDF generation failed', e)
      alert('Error al generar PDF. Intenta de nuevo.')
    }
  }

  return (
    <div>
      <div ref={receiptRef} className="p-4 bg-white border rounded">
        <h3 className="font-semibold mb-2">Reserva #{reservation.id}</h3>
        <div className="text-sm text-gray-700">
          <div><strong>Viaje:</strong> {trip.origin || '-'} → {trip.destination || '-'}</div>
          <div><strong>Bus:</strong> {busInfo}</div>
          <div><strong>Fecha y hora:</strong> {departAt}</div>
          <div><strong>Asiento:</strong> {reservation.seat}</div>
          <div><strong>Precio:</strong> {price}</div>
          <div className="text-xs text-gray-500 mt-2">Creada: {formatDate(reservation.createdAt)}</div>
        </div>
      </div>
      <div className="mt-3">
        <button onClick={downloadPdf} className="px-3 py-1 bg-green-600 text-white rounded">Descargar PDF</button>
      </div>
    </div>
  )
}
