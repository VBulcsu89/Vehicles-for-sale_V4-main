import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchCar, deleteCar, imgUrl } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, canManageCar } = useAuth();
  const { t, lang } = useLanguage();

  const [car, setCar] = useState(null);
  const [errorKey, setErrorKey] = useState("");
  const [deleting, setDeleting] = useState(false);

  const locale = lang === "hu" ? "hu-HU" : "en-US";

  useEffect(() => {
    if (!isLoggedIn) return;

    const controller = new AbortController();
    setErrorKey("");

    fetchCar(id, controller.signal)
      .then(setCar)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErrorKey(err.status === 404 ? "carNotFound" : "carLoadError");
      });

    return () => controller.abort();
  }, [id, isLoggedIn]);

  const handleDelete = async () => {
    if (!window.confirm(t.confirmDeleteCar)) return;

    setDeleting(true);
    try {
      await deleteCar(car.id);
      navigate("/");
    } catch (err) {
      if (err.status === 403) {
        alert(t.deleteForbidden);
      } else if (err.status === 401) {
        alert(t.sessionExpired);
      } else {
        alert(t.deleteFailed(err.status ?? "?"));
      }
      setDeleting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <p style={{ padding: "1rem" }}>
        {t.loginToViewPrefix}
        <Link to="/login">{t.loginToViewLink}</Link>
        {t.loginToViewSuffix}
      </p>
    );
  }

  if (errorKey) return <p style={{ padding: "1rem" }}>{t[errorKey]}</p>;
  if (!car) return <p style={{ padding: "1rem" }}>{t.loading}</p>;

  return (
    <div style={{ padding: "1rem" }}>
      <h1>
        {car.gyarto} {car.model} {car.type}
      </h1>

      {car.images && (
        <img
          src={imgUrl(car.images)}
          alt={`${car.gyarto} ${car.model}`}
          style={{ maxWidth: "100%", width: 480 }}
        />
      )}

      <ul>
        <li>{t.manufacturer}: {car.gyarto}</li>
        <li>{t.licensePlate}: {car.template_plate}</li>
        <li>{t.engine}: {car.eng_volume}</li>
        <li>{t.power}: {car.le} {t.hpUnit}</li>
        <li>{t.colour}: {car.colour}</li>
        <li>{t.vin}: {car.vin_code}</li>
        <li>{t.gearbox}: {t.gearboxMap?.[car.gearbox] ?? car.gearbox}</li>
        <li>{t.drive}: {t.driveMap?.[car.drive_method] ?? car.drive_method}</li>
        <li>
          {t.extras}: {car.extras?.map((x) => x.extra).join(", ") || t.none}
        </li>
        <li>
          {t.registrationDate}:{" "}
          {car.registration_date
            ? new Date(car.registration_date).toLocaleDateString(locale)
            : t.notSpecified}
        </li>
        <li>
          {t.mileage}:{" "}
          {car.mileages_km != null
            ? `${Number(car.mileages_km).toLocaleString(locale)} km`
            : t.notSpecified}
        </li>
        <li>{t.price}: {car.price_eur} EUR</li>
        <li>{t.uploader}: {car.owner ?? t.unknown}</li>
      </ul>

      {canManageCar(car) && (
        <button type="button" onClick={handleDelete} disabled={deleting}>
          {deleting ? t.deleting : t.delete}
        </button>
      )}
    </div>
  );
}