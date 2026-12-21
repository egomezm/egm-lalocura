import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { About } from './pages/About'
import { Home } from './pages/Home'

export default function App() {
  return (
    <HashRouter>
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col p-4">
        <header className="mb-4 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold">La Locura</h1>
          <nav className="flex gap-4">
            <Link to="/">Board</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  )
}
