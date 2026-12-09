// /download/win, /download/mac-arm, /download/mac-intel: sends the visitor to that file in the newest GitHub release
const REPO = 'ascxiao/mesis'
const FILES = {win: /\.exe$/i, 'mac-arm': /arm64\.dmg$/i, 'mac-intel': /x64\.dmg$/i}
const API = `https://api.github.com/repos/${REPO}/releases/latest`

// the cached copy (10 minutes) can predate a file: the Mac installers are attached a few minutes after a release is published
const find = (init, want) => fetch(API, {headers: {accept: 'application/vnd.github+json'}, ...init}).then(r => r.ok ? r.json() : null).then(j => j?.assets?.find(a => want.test(a.name)))

export async function GET(_req, {params}) {
  const {os} = await params, want = FILES[os]
  const fallback = `https://github.com/${REPO}/releases/latest`
  if (!want) return Response.redirect(fallback, 302)
  try {
    const asset = await find({next: {revalidate: 600}}, want) || await find({cache: 'no-store'}, want)
    return Response.redirect(asset ? asset.browser_download_url : fallback, 302)
  } catch {
    return Response.redirect(fallback, 302)
  }
}
