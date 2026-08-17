import { useState } from 'react'
import type { Tag } from './types'
import { TagesUebersicht } from './screens/TagesUebersicht'
import { TagDetail } from './screens/TagDetail'
import { Stammdaten } from './screens/Stammdaten'
import './App.css'

type View = { name: 'uebersicht' } | { name: 'tag'; tag: Tag } | { name: 'stammdaten' }

function App() {
  const [view, setView] = useState<View>({ name: 'uebersicht' })

  if (view.name === 'stammdaten') {
    return <Stammdaten onDone={() => setView({ name: 'uebersicht' })} />
  }

  if (view.name === 'tag') {
    return (
      <TagDetail
        tag={view.tag}
        onZurueck={() => setView({ name: 'uebersicht' })}
        onTagGeaendert={(tag) => setView({ name: 'tag', tag })}
      />
    )
  }

  return (
    <TagesUebersicht
      onTagOeffnen={(tag) => setView({ name: 'tag', tag })}
      onStammdatenOeffnen={() => setView({ name: 'stammdaten' })}
    />
  )
}

export default App
