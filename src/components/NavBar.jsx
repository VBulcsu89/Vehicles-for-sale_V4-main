import { NavLink } from "react-router-dom";
import "../css/NavBar.css";
import { useLanguage } from "../contexts/LanguageContext.jsx";

function NavBar() {
  const { t } = useLanguage();

  return (
    <nav className="navBar">
      <div className="navbar-logo">
        <h1>{t.siteTitle}</h1>
      </div>
      <div className="navbar-links">
        <NavLink to="/" className="nav-link">
          {t.navHome}
        </NavLink>
        <NavLink to="/favorites" className="nav-link">
          {t.navFavorites}
        </NavLink>
        <NavLink to="/about" className="nav-link">
          {t.navAbout}
        </NavLink>
      </div>
    </nav>
  );
}

export default NavBar;