import { twiggyFacts } from '../data.js'
import './project-visuals.css'
import './twiggy-visual.css'

const path = [
  { name: 'AI assistant', note: 'Asks for a dish or an order' },
  { name: 'MCP server', note: `${twiggyFacts.mcpTools} typed tools, bearer token` },
  { name: 'Commerce API', note: 'Cart, preview, order' },
  { name: 'Database', note: 'PostgreSQL' },
]

const guards = [
  { at: 'Between the assistant and the server', rule: 'Restaurant text is scanned and hidden instructions are removed.' },
  { at: 'In the cart', rule: `A dish with a listed allergen or against the diet is refused. Totals above ${twiggyFacts.secondYesAbove} or over budget need a second yes.` },
  { at: 'Before an order', rule: `A preview gives a single-use confirmation id that expires after ${twiggyFacts.confirmationMinutes} minutes.` },
]

export default function TwiggyVisual() {
  return (
    <figure className="pv-visual tv-figure" aria-labelledby="tv-caption">
      <figcaption className="pv-heading" id="tv-caption">
        <span className="pv-heading-label">Request path</span>
        <span className="pv-heading-note">Static diagram</span>
      </figcaption>
      <div className="tv-body">
        <ol className="tv-path" aria-label="Request path, from the assistant to the database">
          {path.map(step => <li key={step.name}><strong>{step.name}</strong><span>{step.note}</span></li>)}
        </ol>
        <ul className="tv-guards" aria-label="Where the safety rules run">
          {guards.map(guard => <li key={guard.at}><strong>{guard.at}</strong><span>{guard.rule}</span></li>)}
        </ul>
        <p className="tv-note">The rules run in server code. The assistant cannot skip them.</p>
      </div>
    </figure>
  )
}
