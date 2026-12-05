import { useState } from 'react'

export default function CourseLogo({ url, provider }) {
  const [failed, setFailed] = useState(false)
  let hostname = ''
  try {
    const site = new URL(url)
    if (site.protocol === 'https:' || site.protocol === 'http:') hostname = site.hostname
  } catch {
    // A malformed resource URL can still show the provider's initial.
  }

  return <span className="dashboard-course-art" aria-hidden="true">
    {hostname && !failed
      ? <img alt="" width="54" height="54" decoding="async" referrerPolicy="no-referrer"
          src={'https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(hostname)}
          onError={() => setFailed(true)} />
      : <span className="dashboard-course-logo-fallback">{provider?.trim().charAt(0).toUpperCase() || '?'}</span>}
  </span>
}
