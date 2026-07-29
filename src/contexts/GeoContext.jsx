import { createContext, useContext, useState, useEffect } from 'react'

const GeoContext = createContext(null)

const LANGUAGES = [
  { code: 'fa', label: 'فارسی', dir: 'rtl', flag: '🇮🇷', currency: 'تومان', dateFormat: 'jalali' },
  { code: 'en', label: 'English', dir: 'ltr', flag: '🇺🇸', currency: 'USD', dateFormat: 'gregorian' },
  { code: 'ar', label: 'العربية', dir: 'rtl', flag: '🇸🇦', currency: 'SAR', dateFormat: 'hijri' },
  { code: 'tr', label: 'Türkçe', dir: 'ltr', flag: '🇹🇷', currency: 'TRY', dateFormat: 'gregorian' },
]

export function GeoProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('aryan_lang')
    return LANGUAGES.find(l => l.code === saved) || LANGUAGES[0]
  })
  const [country, setCountry] = useState('IR')
  const [geoDetected, setGeoDetected] = useState(false)

  useEffect(() => {
    // Auto-detect via IP
    fetch('https://ipapi.co/json/')
      .then(r => r.json())
      .then(data => {
        if (!localStorage.getItem('aryan_lang')) {
          const countryCode = data.country_code || 'IR'
          setCountry(countryCode)
          const map = { IR: 'fa', US: 'en', GB: 'en', SA: 'ar', AE: 'ar', TR: 'tr', DE: 'en' }
          const detected = LANGUAGES.find(l => l.code === (map[countryCode] || 'en')) || LANGUAGES[0]
          setLang(detected)
        }
        setGeoDetected(true)
      })
      .catch(() => setGeoDetected(true))
  }, [])

  useEffect(() => {
    document.documentElement.dir = lang.dir
    document.documentElement.lang = lang.code
    localStorage.setItem('aryan_lang', lang.code)
  }, [lang])

  const switchLang = (code) => {
    const found = LANGUAGES.find(l => l.code === code)
    if (found) setLang(found)
  }

  return (
    <GeoContext.Provider value={{ lang, country, switchLang, LANGUAGES, geoDetected }}>
      {children}
    </GeoContext.Provider>
  )
}

export const useGeo = () => useContext(GeoContext)
