import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="wrap detail">
      <h1>Page not found</h1>
      <Link className="text-link" to="/#projects">
        Return to selected work
      </Link>
    </main>
  )
}
