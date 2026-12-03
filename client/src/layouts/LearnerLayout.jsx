const navigation = [
  ['/', 'Overview'],
  ['/profile', 'My profile'],
  ['/assessment', 'Skills assessment'],
  ['/roadmap', 'Career roadmap'],
  ['/resources', 'Learning resources'],
  ['/opportunities', 'Opportunities'],
  ['/applications', 'My applications'],
]

export function PageHeading({ title, children }) {
  return <header className="mb-6 space-y-2">
    <h1>{title}</h1>
    {children && <p className="max-w-2xl text-muted">{children}</p>}
  </header>
}

export function Overview() {
  return <>
    <section className="mb-8 rounded-3xl bg-brand-dark px-7 py-10 text-white md:p-12">
      <h1>Build skills for your next career step</h1>
      <p className="mt-3 max-w-xl text-mint">Assess what you know, choose a career goal and find opportunities to put your skills to work.</p>
      <a className="mt-6 inline-block rounded-lg bg-mint px-4 py-2.5 font-semibold text-brand-dark" href="#/assessment">Assess my skills</a>
    </section>
    <div className="grid gap-4 md:grid-cols-3">
      {[
        ['/profile', 'Complete your profile', 'Add your education and career interests.'],
        ['/roadmap', 'Plan your learning', 'See which skills to work on next.'],
        ['/opportunities', 'Explore opportunities', 'Browse internships, volunteering and entry-level roles.'],
      ].map(([path, title, detail]) => <a key={path} href={'#' + path} className="card block hover:border-brand">
        <h2>{title}</h2><p className="mt-2 text-sm text-muted">{detail}</p>
      </a>)}
    </div>
  </>
}

export default function LearnerLayout({ path, account, children }) {
  return <>
    <a href="#main-content" onClick={event => {
      event.preventDefault()
      document.getElementById('main-content').focus()
    }} className="sr-only focus:not-sr-only">Skip to content</a>
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <a className="text-xl font-bold tracking-tight text-brand-dark" href="#/">SkillBridge</a>
        {account}
      </div>
    </header>
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 md:py-8">
      <nav aria-label="Learner navigation" className="flex flex-wrap content-start gap-1 md:flex-col">
        {navigation.map(([url, name]) => <a key={url}
          aria-current={path === url ? 'page' : undefined}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-white aria-[current=page]:bg-mint aria-[current=page]:text-brand-dark"
          href={'#' + url}>{name}</a>)}
      </nav>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </div>
  </>
}
