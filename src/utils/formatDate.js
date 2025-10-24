export default function formatDate(isoOrDate, { locale = 'es-GT', timeZone = 'America/Guatemala', dateStyle = 'short', timeStyle = 'medium' } = {}){
  if(!isoOrDate) return ''
  const d = (isoOrDate instanceof Date) ? isoOrDate : new Date(isoOrDate)
  try{
    return new Intl.DateTimeFormat(locale, { dateStyle, timeStyle, timeZone }).format(d)
  } catch(e) {
    // fallback
    return d.toLocaleString()
  }
}
