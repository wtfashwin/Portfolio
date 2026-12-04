import { useState } from 'react'
import { ContextWorkbench } from './ContextWorkbench.jsx'
import './portfolio-actions.css'

export default function ProjectExplorer({ children }) {
 const [mode,setMode]=useState('try')
 return <div className="project-explorer">
  <div className="project-explorer-tabs" role="group" aria-label="Context Dock view"><button type="button" aria-pressed={mode==='try'} onClick={()=>setMode('try')}>Try it</button><button type="button" aria-pressed={mode==='architecture'} onClick={()=>setMode('architecture')}>How it works</button></div>
  <div hidden={mode!=='try'}><ContextWorkbench/></div>
  <div hidden={mode!=='architecture'}>{children}</div>
 </div>
}
