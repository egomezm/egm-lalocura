import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { PercentBadge } from './components/PercentBadge'
import { ComingSoon } from './pages/ComingSoon'
import { Hub } from './pages/Hub'
import { Landing } from './pages/Landing'
import { LaLocuraProvider } from './state/LaLocuraContext'

export default function App() {
  return (
    <LaLocuraProvider>
      <HashRouter>
        <div className="mx-auto flex min-h-screen max-w-4xl flex-col p-4">
          <header className="mb-4 flex items-center justify-between">
            <h1 className="text-3xl font-extrabold">
              <Link to="/">La Locura</Link>
            </h1>
            <PercentBadge />
          </header>
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/hub" element={<Hub />} />
              <Route
                path="/presentation"
                element={<ComingSoon title="Presentation" />}
              />
              <Route
                path="/randomizer"
                element={<ComingSoon title="Randomizer" />}
              />
              <Route path="/upload" element={<ComingSoon title="Students" />} />
              <Route
                path="/settings"
                element={<ComingSoon title="Settings" />}
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </LaLocuraProvider>
  )
}
