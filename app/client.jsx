'use client'
import {useEffect, useRef, useState} from 'react'

import {REPO} from './links'
const DOCKER = `${REPO}#in-a-browser-with-docker`
const SYSTEMS = {win: 'Windows', 'mac-arm': 'Mac (Apple silicon)', 'mac-intel': 'Intel Mac'}

/** which download fits this visitor: a phone or tablet gets none (Mesis is a desktop app), Linux gets Docker, Macs default to Apple silicon */
function useOs() {
  const [os, setOs] = useState('win')
  useEffect(() => {
    const p = navigator.userAgentData?.platform || navigator.platform || '', touchMac = /Mac/i.test(p) && navigator.maxTouchPoints > 1
    setOs(navigator.userAgentData?.mobile || touchMac || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 'phone' : /Mac/i.test(p) ? 'mac-arm' : /Linux|CrOS/i.test(p) ? 'linux' : 'win')
  }, [])
  return os
}

/** the main button: the installer for this computer, straight from the newest GitHub release */
export function Download({small}) {
  const os = useOs(), cls = small ? 'btn go sm' : 'btn go'
  if (os === 'phone') return <SendLink className={cls} label={small ? 'Send link' : 'Send the link to your computer'} />
  if (os === 'linux') return <a className={cls} href={DOCKER} target="_blank" rel="noopener">Run it with Docker</a>
  return <a className={cls} href={`/download/${os}`}>Download{small ? '' : ` for ${os === 'mac-arm' ? 'Mac' : SYSTEMS[os]}`}</a>
}

/** on a phone: Mesis is a desktop app, so hand the link over to the visitor's computer (share sheet, or copy) */
function SendLink({className, label}) {
  const [done, setDone] = useState(false)
  const send = async () => {
    const url = location.origin
    if (navigator.share) try { return await navigator.share({title: 'Mesis', url}) } catch (e) { if (e.name === 'AbortError') return }
    try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000) } catch {}
  }
  return <button type="button" className={className} onClick={send}>{done ? 'Link copied' : label}<span className="sr" aria-live="polite">{done ? 'Link copied' : ''}</span></button>
}

/** the other installers, as plain links */
export function Others() {
  const os = useOs(), others = Object.keys(SYSTEMS).filter(k => k !== os)
  return <p className="others">{os === 'phone' ? 'Mesis runs on Windows and Mac computers: ' : 'Also for '}{others.map((k, i) => <span key={k}>{i ? (i === others.length - 1 ? ' and ' : ', ') : ''}<a href={`/download/${k}`}>{SYSTEMS[k]}</a></span>)}, or <a href={DOCKER} target="_blank" rel="noopener">in a browser with Docker</a>.</p>
}

// what each installer's warning looks like, how to get past it, and why it's safe
const NOTES = {
  mac: {
    title: 'Your Mac will ask before opening Mesis.',
    why: <>The first time you open Mesis, macOS says it couldn't verify it. That's because Mesis isn't registered with Apple yet (it costs 9 a year), not because anything is wrong with it.</>,
    steps: [<>Open the download and drag Mesis into Applications.</>, <>Open Mesis. When macOS warns you, click <b>Done</b>.</>, <>Go to System Settings, then Privacy &amp; Security, scroll down and click <b>Open Anyway</b>.</>],
    small: <>On macOS 14 or earlier, you can instead right-click Mesis in Applications and choose <b>Open</b>. You only do this the first time you open it.</>,
    built: <><b>Built in public.</b> The Mac version is built on GitHub's own Macs, straight from that public code.</>,
  },
  win: {
    title: 'Windows will ask before installing Mesis.',
    why: <>When you run the installer, Windows shows a blue screen that says <b>Windows protected your PC</b>. That's because the installer isn't code-signed yet (a signing certificate costs hundreds of dollars a year), not because anything is wrong with it.</>,
    steps: [<>Open the installer from your downloads.</>, <>When Windows says it protected your PC, click <b>More info</b>.</>, <>Click <b>Run anyway</b>, then follow the installer.</>],
    small: <>If your browser says the file isn't commonly downloaded, choose <b>Keep</b>.</>,
    built: <><b>Nothing hidden.</b> The installer is made from that public code, and anyone can build it themselves.</>,
  },
}

/** a download starts as usual and this opens with it: Windows and macOS warn because the app isn't signed yet, so say why, how to open it, and why it's safe */
export function InstallNote() {
  const d = useRef(null), [os, setOs] = useState('mac'), n = NOTES[os]
  useEffect(() => {
    const open = e => { const a = e.target.closest?.('a[href^="/download/mac"], a[href^="/download/win"]'); if (!a) return
      setOs(a.getAttribute('href').startsWith('/download/win') ? 'win' : 'mac'); d.current?.showModal(); d.current?.querySelector('h2').focus() }
    document.addEventListener('click', open)
    return () => document.removeEventListener('click', open)
  }, [])
  return (
    <dialog ref={d} className="macnote" aria-labelledby="mn-t" onClick={e => { if (e.target === d.current) d.current.close() }}>
      <h2 id="mn-t" tabIndex={-1}>{n.title} <em>It's safe.</em></h2>
      <p>Your download has started. {n.why}</p>
      <h3>To {os === 'win' ? 'install' : 'open'} it</h3>
      <ol>{n.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
      <p className="small">{n.small}</p>
      <h3>Why you can trust it</h3>
      <ul>
        <li><b>Open source.</b> All the code is public on GitHub, for anyone to read.</li>
        <li>{n.built}</li>
        <li><b>Private.</b> Your designs never leave your computer. The only thing Mesis checks online is whether there's a new version.</li>
      </ul>
      <div className="actions"><button type="button" className="btn go" onClick={() => d.current.close()}>Got it</button><a className="btn plain" href={REPO} target="_blank" rel="noopener">See the code</a></div>
    </dialog>
  )
}

/** a sideways strip with previous / next buttons */
export function Rail({label, children}) {
  const r = useRef(null), go = d => r.current.scrollBy({left: d * r.current.clientWidth * 0.8, behavior: 'smooth'})
  return (
    <div className="rail">
      <div className="rail-nav"><button type="button" onClick={() => go(-1)} aria-label={`Scroll ${label} left`}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button><button type="button" onClick={() => go(1)} aria-label={`Scroll ${label} right`}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button></div>
      <ul ref={r} aria-label={label} tabIndex={0}>{children}</ul>
    </div>
  )
}

/** a looping export video that respects reduced motion */
export function Loop({src, label}) {
  const v = useRef(null)
  useEffect(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.current.play().catch(() => {}) }, [])
  return <video ref={v} src={src} muted loop playsInline preload="metadata" width="1000" height="1000" aria-label={label} />
}
