import { useState } from "react";
import { useVehicleContext } from "../contexts/VehicleContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import VehicleDetails from "../components/VehicleDetails";
import "../css/Favorites.css";

function Favorites() {
  const { favorites, clearFavorites } = useVehicleContext();
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState(null);

  const handleClearAll = () => {
    if (!window.confirm(t.confirmClearFavorites)) return;
    clearFavorites();
    setSelectedId(null);
  };

  if (favorites.length === 0) {
    return (
      <div className="favorites-empty">
        <h2>{t.noFavorites}</h2>
      </div>
    );
  }

  return (
    <div className="favorites">
      <div className="favorites-header"></div>
      <h2>{t.favoriteVehicles}</h2>
      <button type="button" className="clear-favorites" onClick={handleClearAll}>
        {t.clearAllFavorites}
      </button>

      <div className="vehicle-list">
        {favorites.map((vehicle) => (
          <button
            key={vehicle.id}
            type="button"
            className="fav-card"
            onClick={() => setSelectedId(vehicle.id)}
          >
            <span className="fav-title">
              {vehicle.gyarto} {vehicle.model}
            </span>
            <span className="card-sub">{vehicle.type}</span>
            <span className="price">{vehicle.price_eur} €</span>
          </button>
        ))}
      </div>

      {selectedId && (
        <VehicleDetails id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

export default Favorites;