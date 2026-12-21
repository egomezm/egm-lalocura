import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { PercentBadge } from './components/PercentBadge'
import { ComingSoon } from './pages/ComingSoon'
import { Hub } from './pages/Hub'
import { Landing } from './pages/Landing'
import { SettingsPage } from './pages/Settings'
import { UploadPage } from './pages/Upload'
import { LaLocuraProvider } from './state/LaLocuraContext'
import { SettingsProvider } from './state/SettingsContext'
import { StudentsProvider } from './state/StudentsContext'

export default function App() {
  return (
    <SettingsProvider>
      <StudentsProvider>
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
                  <Route path="/upload" element={<UploadPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </HashRouter>
        </LaLocuraProvider>
      </StudentsProvider>
    </SettingsProvider>
  )
}
