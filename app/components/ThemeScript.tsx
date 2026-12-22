'use client'

import { useRef } from 'react'
import { useServerInsertedHTML } from 'next/navigation'

export default function ThemeScript() {
  const inserted = useRef(false)

  useServerInsertedHTML(() => {
    if (inserted.current) return null
    inserted.current = true
    return (
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{var t=localStorage.getItem('202one-theme');if(t==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}})()`,
        }}
      />
    )
  })

  return null
}
