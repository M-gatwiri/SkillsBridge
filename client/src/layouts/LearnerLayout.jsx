import { useState } from 'react'

const navigation = [
  ['/', 'Dashboard', '\u25a6'],
  ['/roadmap', 'Career roadmap', '\u2197'],
  ['/assessment', 'Skills assessment', '\u25ce'],
  ['/resources', 'Learning resources', '\u25a4'],
  ['/opportunities', 'Opportunities', '\u25c7'],
  ['/applications', 'My applications', '\u2713'],
  ['/profile', 'My profile', '\u25cb'],
]

const icons = {
  search: 'M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-2 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12a2 2 0 0 0 4 0',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1a8 6 0 0 1 16 0v1',
  spark: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',
}

function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

export function PageHeading({ title, children }) {
  return <header className="mb-6 space-y-2">
    <h1>{title}</h1>
    {children && <p className="max-w-2xl text-muted">{children}</p>}
  </header>
}

export default function LearnerLayout({ path, account, user, query, setQuery, children }) {
  const [dark, setDark] = useState(false)
  const [panel, setPanel] = useState(null)
  const label = navigation.find(([url]) => url === path)?.[1] || 'Learner workspace'
  const toggle = name => setPanel(current => current === name ? null : name)
  const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

  return <div className={'workspace' + (dark ? ' workspace-dark' : '')}>
    <a href="#main-content" onClick={event => {
      event.preventDefault()
      document.getElementById('main-content').focus()
    }} className="skip-link sr-only focus:not-sr-only">Skip to content</a>
    <aside className="workspace-sidebar">
      <a className="workspace-brand" href="#/"><span aria-hidden="true">S</span>SkillBridge</a>
      <nav aria-label="Learner navigation">
        {navigation.map(([url, name, icon]) => <a key={url}
          aria-current={path === url ? 'page' : undefined}
          href={'#' + url}><span aria-hidden="true">{icon}</span>{name}</a>)}
      </nav>
    </aside>
    <div className="workspace-content">
      <header className="workspace-topbar">
        <div className="toolbar-left">
          {path === '/' ? <label className="toolbar-search"><Icon name="search" /><span className="sr-only">Search job sources</span><input type="search" value={query} placeholder="Search job sources" onChange={event => setQuery(event.target.value)} /></label> : <span>{label}</span>}
          <button type="button" className="toolbar-assistant" aria-expanded={panel === 'assistant'} onClick={() => toggle('assistant')}>AI Assistant <Icon name="spark" /></button>
        </div>
        <div className="toolbar-right">
          <button type="button" className="toolbar-icon" aria-label="Dark theme" aria-pressed={dark} onClick={() => setDark(value => !value)}><Icon name="sun" /></button>
          <button type="button" className="toolbar-icon" aria-label="Notifications" aria-expanded={panel === 'notifications'} onClick={() => toggle('notifications')}><Icon name="bell" /></button>
          <button type="button" className="toolbar-icon toolbar-avatar" aria-label="Profile and account" aria-expanded={panel === 'account'} onClick={() => toggle('account')}>{initials || <Icon name="profile" />}</button>
        </div>
        {panel && <section className="toolbar-popover" aria-label={panel === 'assistant' ? 'AI Assistant' : panel === 'account' ? 'Account' : 'Notifications'} onKeyDown={event => {
          if (event.key === 'Escape') setPanel(null)
        }}>
          {panel === 'assistant' && <><h2>AI Assistant</h2><p>AI chat is unavailable. Explore SkillBridge resources below.</p><a href="#/roadmap" className="text-link" onClick={() => setPanel(null)}>Career roadmap</a><a href="#/resources" className="text-link" onClick={() => setPanel(null)}>Learning resources</a></>}
          {panel === 'notifications' && <><h2>Notifications</h2><p>You have no notifications.</p></>}
          {panel === 'account' && <><h2>Account</h2>{user && <a className="text-link" href="#/profile" onClick={() => setPanel(null)}>My profile</a>}<div onClick={() => setPanel(null)}>{account}</div></>}
        </section>}
      </header>
      <main id="main-content" className="workspace-main" tabIndex={-1}>{children}</main>
    </div>
  </div>
}
