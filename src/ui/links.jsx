// Shared link pieces for sections that point at other sites.
export const External = ({ href, children, className = '' }) => <a className={className} href={href} target="_blank" rel="noreferrer">{children}<span className="external-arrow" aria-hidden="true">↗</span></a>

export const MergeSymbol = () => <span className="merge-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6v12m0-8c0 0 12 0 12 8" /><circle cx="6" cy="4" r="2" /><circle cx="6" cy="20" r="2" /><circle cx="18" cy="20" r="2" /></svg></span>
