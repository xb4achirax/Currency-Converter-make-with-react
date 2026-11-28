import { useCurrContext } from "../contexts/useCurrContext.jsx"

export default function NavBar() {
  const {currencies} = useCurrContext();
  return (
    <nav className="nav-shell" aria-label="Primary navigation">
      <header className="navbar">
        <a href="/" className="navbar__brand" aria-label="FX Checker home">
          <span className="navbar__logo" aria-hidden="true">/</span>
          <span className="navbar__name">FX_CHECKER</span>
        </a>
        <p className="navbar__meta">
          <span id="currency-count">{currencies.length}</span> currencies · EOD · ECB data
        </p>
      </header>
    </nav>
  )
}
