import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useVehicleContext } from "../contexts/VehicleContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import "../css/FavoriteButton.css";

export default function FavoriteButton({ vehicle }) {
  const { isLoggedIn } = useAuth();
  const { isFavorite, addtoFavorites, removeFromFavorites } = useVehicleContext();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const active = isFavorite(vehicle.id);

  const handleClick = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (active) {
      removeFromFavorites(vehicle.id);
    } else {
      addtoFavorites(vehicle);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={
        !isLoggedIn
          ? t.loginToFavorite
          : active
          ? t.removeFromFavorites
          : t.addToFavorites
      }
      title={!isLoggedIn ? t.loginToFavorite : undefined}
      className={`favorite-button ${active ? "is-favorite" : ""}`}
    >
      {active ? "♥" : "♡"}
    </button>
  );
}