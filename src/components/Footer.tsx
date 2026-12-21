import pkg from '../../package.json'

export function Footer() {
  return (
    <footer className="py-4 text-center text-xs text-gray-400">
      v{pkg.version}
    </footer>
  )
}
