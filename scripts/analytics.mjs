// Page views are counted with GoatCounter (https://www.goatcounter.com): no cookies,
// no personal data, and no consent banner. Set `code` to the GoatCounter site code,
// the part before .goatcounter.com. An empty code adds nothing to any page.
export const analytics = { code: '' }

// Pinned script with a subresource integrity hash, so only this exact file can run.
// The script skips localhost and automated browsers, so local builds count nothing.
const script = {
  src: 'https://gc.zgo.at/count.v5.js',
  integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ',
}

export function counterTag(code = analytics.code) {
  if (!code) return ''
  if (!/^[a-z0-9][a-z0-9-]{0,49}$/.test(code)) throw new Error(`GoatCounter code must be lower-case letters, digits or hyphens: ${code}`)
  return `<script data-goatcounter="https://${code}.goatcounter.com/count" async src="${script.src}" crossorigin="anonymous" integrity="${script.integrity}"></script>`
}
