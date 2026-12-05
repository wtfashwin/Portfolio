const files = {
  GitHub: 'github.svg', LinkedIn: 'linkedin.png', Kaggle: 'kaggle.png',
  Medium: 'medium.svg', CodePen: 'codepen.svg', LeetCode: 'leetcode.svg',
  GeeksforGeeks: 'geeksforgeeks.svg', Codolio: 'codolio.png', Credly: 'credly.png',
  TIJER: 'tijer.png', Twine: 'twine.png', Collective: 'collective.png',
  PyPI: 'pypi.svg', RemoteOK: 'remoteok.png',
}

export default function PlatformLogo({ platform, fallback = false }) {
  const file = files[platform]
  if (!file) return fallback ? <span className="platform-logo platform-logo-initial" aria-hidden="true">{platform.charAt(0)}</span> : null
  const source = `./platform-logos/${file}`
  const monochrome = file.endsWith('.svg') || file === 'twine.png'
  return (
    <span className={`platform-logo${monochrome ? ' platform-logo-monochrome' : ''}`} style={monochrome ? { maskImage: `url("${source}")`, WebkitMaskImage: `url("${source}")` } : undefined} data-logo-src={source} aria-hidden="true">
      {!monochrome && <img src={source} alt="" loading="lazy" width="26" height="26" />}
    </span>
  )
}
