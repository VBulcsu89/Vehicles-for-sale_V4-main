import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createCar, getCarExtras, getGyarto, getModel, getType } from "../services/api";

const EMPTY_FORM = {
    gyarto_id: "",
    model_Id: "",
    type_id: "",
    vin_code: "",
    template_plate: "",
    colour: "",
    prd_yr: "",
    registration_date: "",
    mileages_km: "",
    price_eur: "",
    notes: "",
    eng_volume: "",
    drive_type: "",
    transmission: "",
    owner_id: "",
};

function UploadCar() {
    const navigate = useNavigate();

    // Választható listák (a backendből)
    const [gyartok, setGyartok] = useState([]);
    const [modellek, setModellek] = useState([]);
    const [tipusok, setTipusok] = useState([]);
    const [extras, setExtras] = useState([]);

    // Kiválasztott értékek
    const [gyartoId, setGyartoId] = useState("");
    const [modelId, setModelId] = useState("");
    const [typeId, setTypeId] = useState("");
    const [mentettExtras, setMentettExtras] = useState([]); // extra ID-k
    const [kep, setKep] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    // Állapot
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");

    // Induláskor: gyártók és extrák
    useEffect(() => {
        async function load() {
            try {
                const [gy, ex] = await Promise.all([getGyarto(), getCarExtras()]);
                setGyartok(gy);
                setExtras(ex);
            } catch (err) {
                console.error("Betöltési hiba:", err);
                setErrors({ general: "Az adatok betöltése nem sikerült." });
            }
        }
        load();
    }, []);

    // Gyártó változik -> modellek betöltése
    async function handleGyartoChange(e) {
        const id = e.target.value;
        setGyartoId(id);
        setModelId(""); setTypeId("");
        setModellek([]); setTipusok([]);
        if (id) {
            try { setModellek(await getModel(id)); }
            catch (err) { console.error(err); }
        }
    }

    // Modell változik -> típusok betöltése
    async function handleModelChange(e) {
        const id = e.target.value;
        setModelId(id);
        setTypeId("");
        setTipusok([]);
        if (id) {
            try { setTipusok(await getType(id)); }
            catch (err) { console.error(err); }
        }
    }

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    }

    function toggleExtra(id) {
        const s = String(id);
        setMentettExtras((prev) =>
            prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
        );
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErrors({});
        setSuccess("");
        setSaving(true);

        const fd = new FormData();
        fd.append("gyarto_id", gyartoId);
        fd.append("model_Id", modelId);
        fd.append("type_id", typeId);
        fd.append("eng_volume", form.eng_volume);
        fd.append("drive_type", form.drive_type);
        fd.append("transmission", form.transmission);
        fd.append("owner_id", form.owner_id);

        fd.append("vin_code", form.vin_code.toUpperCase());
        fd.append("template_plate", form.template_plate.toUpperCase());
        if (form.colour) fd.append("colour", form.colour); // üresen a backend alapértéke marad
        fd.append("prd_yr", form.prd_yr);
        fd.append("registration_date", form.registration_date);
        fd.append("mileages_km", form.mileages_km);
        fd.append("price_eur", form.price_eur);
        fd.append("notes", form.notes);

        mentettExtras.forEach((id) => fd.append("extras", id)); // minden extra külön sor
        if (kep) fd.append("images", kep);

        try {
            await createCar(fd);
            setSuccess("Az autó sikeresen feltöltve.");
            setGyartoId(""); setModelId(""); setTypeId("");
            setModellek([]); setTipusok([]);
            setMentettExtras([]); setKep(null); setForm(EMPTY_FORM);
            e.target.reset();   // a fájl input törléséhez
            navigate("/");   // mentés után ide navigál (később az autó oldalára lehetne)
        } catch (err) {
            if (err.status === 400 && err.data) setErrors(err.data);
            else if (err.status === 401) setErrors({ general: "Be kell jelentkezned az autó feltöltéséhez." });
            else setErrors({ general: "A mentés nem sikerült." });
        } finally {
            setSaving(false);
        }
    }

    // Hibaüzenet egy mező alatt
    const hiba = (nev) =>
        errors[nev] ? (
            <small className="field_error" style={{ color: "crimson" }}>
                {[].concat(errors[nev]).join(" ")}
            </small>
        ) : null;

    return (
        <div className="upload_car_container">
            <h1>Autó feltöltése</h1>

            <form className="car_details" onSubmit={handleSubmit}>
                <p>Márka</p>
                <select value={gyartoId} onChange={handleGyartoChange} required>
                    <option value="">Válassz márkát</option>
                    {gyartok.map((g) => (
                        <option key={g.id} value={g.id}>{g.gyarto}</option>
                    ))}
                </select>
                {hiba("gyarto_id")}

                <p>Modell</p>
                <select value={modelId} onChange={handleModelChange}
                        disabled={!gyartoId} required>
                    <option value="">Válassz modellt</option>
                    {modellek.map((m) => (
                        <option key={m.id} value={m.id}>{m.model}</option>
                    ))}
                </select>
                {hiba("model_Id")}

                <p>Típus</p>
                <select value={typeId} onChange={(e) => setTypeId(e.target.value)}
                        disabled={!modelId} required>
                    <option value="">Válassz típust</option>
                    {tipusok.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.type} ({t.eng_volume}, {t.le} LE)
                        </option>
                    ))}
                </select>
                {hiba("type_id")}

                <p>Extrák</p>
                <div className="extras_list">
                    {extras.map((x) => (
                        <label key={x.id} style={{ display: "block" }}>
                            <input
                                type="checkbox"
                                checked={mentettExtras.includes(String(x.id))}
                                onChange={() => toggleExtra(x.id)}
                            />{" "}
                            {x.extra}
                        </label>
                    ))}
                </div>
                {hiba("extras")}

                <p>Kép</p>
                <input type="file" accept="image/*"
                       onChange={(e) => setKep(e.target.files[0] || null)} />
                {hiba("images")}

                <p>Motor ürhengertérfogat (cm³)</p>
                <input type="number" name="eng_volume" min="0"
                    value={form.eng_volume} onChange={handleChange} required />
                {hiba("eng_volume")}

                <p>Hajtás Típusa</p>
                <select name="drive_type" value={form.drive_type} onChange={handleChange} required>
                    <option value="">Válassz hajtást</option>
                    <option value="FWD">Elsőkerék-meghajtás (FWD)</option>
                    <option value="RWD">Hátsókerék-meghajtás (RWD)</option>
                    <option value="AWD">Összkerék-meghajtás (AWD)</option>
                </select>
                {hiba("drive_type")}

                <p>Váltó Típusa</p>
                <select name="transmission" value={form.transmission} onChange={handleChange} required>
                    <option value="">Válassz váltót</option>
                    <option value="MANUAL">Manuális</option>
                    <option value="AUTOMATIC">Automata</option>
                    <option value="SEMI_AUTOMATIC">Félautomata</option>
                </select>
                {hiba("transmission")}

                <p>Alvázszám (17 karakter)</p>
                <input type="text" name="vin_code" maxLength={17}
                       value={form.vin_code} onChange={handleChange} required />
                {hiba("vin_code")}

                <p>Rendszám (pl. ABCD-123)</p>
                <input type="text" name="template_plate" maxLength={8}
                       value={form.template_plate} onChange={handleChange} required />
                {hiba("template_plate")}

                <p>Szín</p>
                <input type="text" name="colour" placeholder="Vörös"
                       value={form.colour} onChange={handleChange} />
                {hiba("colour")}

                <p>Gyártási év</p>
                <input type="number" name="prd_yr" min="1900" max="2100"
                       value={form.prd_yr} onChange={handleChange} required />
                {hiba("prd_yr")}

                <p>Forgalomba helyezés dátuma</p>
                <input type="date" name="registration_date"
                       value={form.registration_date} onChange={handleChange} required />
                {hiba("registration_date")}

                <p>Óraállás (km)</p>
                <input type="number" name="mileages_km" min="0"
                       value={form.mileages_km} onChange={handleChange} required />
                {hiba("mileages_km")}

                <p>Ár</p>
                <input type="number" name="price_eur" min="0"
                       value={form.price_eur} onChange={handleChange} required /> EUR
                {hiba("price_eur")}

                <p>Leírás</p>
                <input type="text" name="notes" maxLength={255}
                       value={form.notes} onChange={handleChange} required />
                {hiba("notes")}

                {errors.general && <p style={{ color: "crimson" }}>{errors.general}</p>}
                {errors.detail && <p style={{ color: "crimson" }}>{errors.detail}</p>}
                {errors.non_field_errors && (
                    <p style={{ color: "crimson" }}>{[].concat(errors.non_field_errors).join(" ")}</p>
                )}
                {success && <p style={{ color: "green" }}>{success}</p>}

                <br />
                <button type="submit" disabled={saving}>
                    {saving ? "Mentés..." : "Autó feltöltése"}
                </button>
            </form>
        </div>
    );
}

export default UploadCar;
