import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { api, type Role } from '../api/client'
import type { Demo } from '../data/useDemo'
import { ArtBadge, Dialog, Icon } from './UI'

type Mode = 'demo' | 'signin' | 'signup'

/** Quick demo sandbox, live sign-in and live sign-up on one panel. */
export function AccountPanel({ demo, destination }: { demo: Demo; destination?: string }) {
  const [mode, setMode] = useState<Mode>('demo')
  const [role, setRole] = useState<Role>('member')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = (next: Role) => { window.location.hash = next === 'member' && destination ? `#/member/${destination}` : `#/${next}` }

  async function quickDemo() {
    setBusy(true); setError('')
    const ok = await demo.startDemo(role)
    setBusy(false)
    if (ok) go(role)
    else setError('The demo server could not be reached. Please try again in a moment.')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const value = (key: string) => String(fields.get(key) ?? '').trim()
    setBusy(true); setError('')
    try {
      const session = mode === 'signin'
        ? await api.login(value('email'), String(fields.get('password') ?? ''))
        : await api.signup({ role, name: value('name'), email: value('email'), password: String(fields.get('password') ?? ''),
          ...(role === 'farmer' ? { farmName: value('farmName'), inviteCode: value('inviteCode') } : {}) })
      demo.signIn(session)
      go(session.user.role)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const roles = <fieldset className="role-options"><legend className="sr-only">Role</legend>
    <label><input type="radio" name="role" checked={role === 'member'} onChange={() => setRole('member')} /><ArtBadge name="family" size={52} /><span><strong>Member</strong><small>Follow farm projects, share a harvest, order and book visits.</small></span></label>
    <label><input type="radio" name="role" checked={role === 'farmer'} onChange={() => setRole('farmer')} /><ArtBadge name="palm" size={52} /><span><strong>Farmer</strong><small>Manage projects, harvests, orders and visits.</small></span></label>
  </fieldset>

  return <section className="login-panel">
    <div className="account-tabs" role="tablist" aria-label="How to continue">
      {([['demo', 'Quick demo'], ['signin', 'Sign in'], ['signup', 'Create account']] as const).map(([key, label]) =>
        <button key={key} type="button" role="tab" aria-selected={mode === key} className={mode === key ? 'active' : ''} onClick={() => { setMode(key); setError('') }}>{label}</button>)}
    </div>
    {demo.session && <p className="notice">Signed in as {demo.session.user.name} ({demo.session.user.role}, {demo.session.workspace.kind === 'demo' ? 'demo sandbox' : 'live network'}).
      {' '}<a className="text-link" href={`#/${demo.session.user.role}`}>Continue →</a>{' '}
      <button type="button" className="text-button" onClick={() => void demo.signOut()}>Sign out</button></p>}
    {mode === 'demo' && <>
      <p className="eyebrow accent">PRIVATE DEMO SANDBOX</p><h1>Try Liwa Roots now</h1>
      <p>We create a private sandbox with fictional farms, just for you. Your changes are saved for seven days, and you can open the other role on a second device.</p>
      {roles}
      <button className="button" type="button" disabled={busy} onClick={() => void quickDemo()}>{busy ? 'Preparing your sandbox…' : `Start as ${role}`} <Icon name="arrow" size={18} /></button>
    </>}
    {mode !== 'demo' && <form className="form-stack" onSubmit={event => void submit(event)}>
      <p className="eyebrow accent">LIVE NETWORK</p><h1>{mode === 'signin' ? 'Welcome back' : 'Join Liwa Roots'}</h1>
      <p>{mode === 'signin' ? 'Sign in to your member or farmer account.' : 'Members can join freely. Growers need the farmer invite code from the Liwa Roots team.'}</p>
      {mode === 'signup' && roles}
      {mode === 'signup' && <label className="field">Your name<input name="name" required maxLength={60} autoComplete="name" /></label>}
      <label className="field">Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
      <label className="field">Password<input name="password" type="password" required minLength={mode === 'signup' ? 8 : 1} maxLength={200} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} /></label>
      {mode === 'signup' && role === 'farmer' && <>
        <label className="field">Farm name<input name="farmName" required minLength={2} maxLength={60} /></label>
        <label className="field">Farmer invite code<input name="inviteCode" required maxLength={100} autoComplete="off" /></label>
      </>}
      <button className="button" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      <p className="hint">We store your name, email and a hashed password only. No payments are collected.</p>
    </form>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </section>
}

function Waiting({ title, children }: { title: string; children?: ReactNode }) {
  return <main className="portal-state wrap section" id="main-content"><p className="eyebrow accent">LIWA ROOTS</p><h1>{title}</h1>{children}</main>
}

/**
 * Makes sure the visitor has a session for the portal role. Without one, it starts a demo
 * sandbox so the one-click demo links keep working; a demo session switches role in place.
 */
export function RoleGate({ demo, role, children }: { demo: Demo; role: Role; children: ReactNode }) {
  const { session, status } = demo
  // Only someone who arrives without a session gets a demo. Signing out here must not start a new one.
  const started = useRef(Boolean(session))
  useEffect(() => {
    if (session && session.user.role !== role && session.counterpart?.role === role) demo.switchRole()
    if (!session && status !== 'expired' && status !== 'error' && !started.current) {
      started.current = true
      void demo.startDemo(role)
    }
  }, [session, status, role, demo])

  if (status === 'expired') return <Waiting title="This session has ended">
    <p>Demo sandboxes expire after seven days. Start a fresh one in a single click.</p>
    <div className="actions"><button className="button" onClick={() => { started.current = true; void demo.startDemo(role) }}>Start a new demo</button><a className="button secondary" href="#/login">Sign in</a></div>
  </Waiting>
  if (status === 'error' && !session) return <Waiting title="We could not reach the server">
    <p>{demo.error || 'Please check your connection and try again.'}</p>
    <div className="actions"><button className="button" onClick={() => void demo.startDemo(role)}>Try again</button><a className="button secondary" href="#/">Back to the story</a></div>
  </Waiting>
  if (session && session.user.role !== role && session.counterpart?.role !== role) return <Waiting title={`This page is for ${role}s`}>
    <p>You are signed in as a {session.user.role}. Sign in with a {role} account to continue.</p>
    <div className="actions"><a className="button" href={`#/${session.user.role}`}>Go to my portal</a><button className="button secondary" onClick={() => { void demo.signOut().then(() => { window.location.hash = '#/login' }) }}>Sign out</button></div>
  </Waiting>
  if (status === 'error') return <Waiting title="We could not load your farm data">
    <p>{demo.error}</p><button className="button" onClick={() => void demo.refresh()}>Try again</button>
  </Waiting>
  if (status !== 'ready' || session?.user.role !== role) return <Waiting title={session ? 'Loading your farm data…' : 'Preparing your demo sandbox…'} />
  return <>{children}</>
}

export function JoinPage({ demo, code }: { demo: Demo; code: string }) {
  const tried = useRef(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (tried.current) return
    tried.current = true
    void demo.join(code).then(session => {
      if (session) window.location.replace(`#/${session.user.role}`)
      else setFailed(true)
    })
  }, [code, demo])
  return failed ? <Waiting title="This link has expired">
    <p>{demo.error || 'Join links work once, for 24 hours. Create a new one from the other device.'}</p>
    <a className="button" href="#/login">Start your own demo</a>
  </Waiting> : <Waiting title="Joining the shared sandbox…" />
}

/** Shows a one-time link and QR code that opens this sandbox in the other role on another device. */
export function ShareDevice({ demo }: { demo: Demo }) {
  const [open, setOpen] = useState(false)
  const [share, setShare] = useState<{ url: string; role: Role; svg?: string }>()
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  if (!demo.isDemo) return null

  async function create() {
    setOpen(true); setShare(undefined); setError(''); setCopied(false)
    try {
      const result = await api.share()
      setShare({ url: result.url, role: result.role })
      // Loaded on demand so the QR encoder stays out of the main bundle.
      const { default: qrcode } = await import('qrcode-generator')
      const qr = qrcode(0, 'M')
      qr.addData(result.url)
      qr.make()
      setShare({ url: result.url, role: result.role, svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true }))}` })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not create a link.')
    }
  }

  return <>
    <button type="button" className="button small secondary" onClick={() => void create()}>Open on another device</button>
    {open && <Dialog title="Open this sandbox on another device" close={() => setOpen(false)}>
      {error && <p className="form-error" role="alert">{error}</p>}
      {!share && !error && <p>Creating a secure link…</p>}
      {share && <div className="share-device">
        <p>Scan with a phone to open the <strong>{share.role}</strong> view of this same sandbox. Changes appear live on both screens.</p>
        {share.svg ? <img src={share.svg} width="220" height="220" alt={`QR code that opens the ${share.role} view`} /> : <p className="hint">Preparing QR code…</p>}
        <label className="field">Or copy the link<input readOnly value={share.url} onFocus={event => event.currentTarget.select()} /></label>
        <div className="actions"><button type="button" className="button small" onClick={() => {
          void navigator.clipboard?.writeText(share.url).then(() => setCopied(true)).catch(() => undefined)
        }}>{copied ? 'Copied' : 'Copy link'}</button></div>
        <p className="hint">The link works once and expires in 24 hours.</p>
      </div>}
    </Dialog>}
  </>
}

/** Small rating and comment form; every response is stored as evidence from real testers. */
export function Feedback({ demo, page }: { demo: Demo; page: string }) {
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  if (state === 'sent') return <aside className="feedback tile" aria-live="polite"><strong>Thank you!</strong><p>Your feedback helps us shape Liwa Roots for Liwa’s farms and families.</p></aside>
  return <aside className="feedback tile" aria-labelledby="feedback-title">
    <h2 id="feedback-title">How useful is Liwa Roots for you?</h2>
    <form className="form-stack" onSubmit={async event => {
      event.preventDefault()
      if (!rating) return
      setState('sending')
      try {
        await api.feedback({ rating, message: message.trim(), page: `${demo.session?.user.role ?? 'guest'}:${page}` })
        setState('sent')
      } catch {
        setState('error')
      }
    }}>
      <div className="actions" role="group" aria-label="Rating from 1 to 5">{[1, 2, 3, 4, 5].map(value =>
        <button key={value} type="button" className={`button small ${rating === value ? '' : 'secondary'}`} aria-pressed={rating === value} onClick={() => setRating(value)}>{value}</button>)}
        <span className="hint">1 = not useful · 5 = very useful</span></div>
      <label className="field">What would make it better? (optional)<textarea rows={2} maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} /></label>
      <button className="button small" disabled={!rating || state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send feedback'}</button>
      {state === 'error' && <p className="form-error" role="alert">Feedback could not be sent. Please try again.</p>}
    </form>
  </aside>
}
