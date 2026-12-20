"use client";

import { useState } from "react";
import type { DemoLocation } from "../demo/project-data";

export default function Statistics({ locations }: { locations: DemoLocation[] }) {
  const [locationId, setLocationId] = useState("");
  const scope = locations.filter(location => !locationId || location.id === locationId);
  const apartments = scope.flatMap(location => location.apartments);
  const installed = apartments.reduce((total, item) => total + item.installed, 0);
  const complete = apartments.filter(item => item.completed === true).length;
  return (
    <>
      <label className="stats-filter">Lokalizacja statystyk
        <select aria-label="Lokalizacja statystyk" value={locationId} onChange={event => setLocationId(event.target.value)}>
          <option value="">Wszystkie lokalizacje</option>
          {locations.map(location => <option key={location.id} value={location.id}>{location.city}, {location.address}</option>)}
        </select>
      </label>
      <div className="metrics">
        <div className="metric"><strong>{scope.length}</strong>Lokalizacje</div>
        <div className="metric"><strong>{apartments.length}</strong>Lokale</div>
        <div className="metric"><strong>{installed}</strong>Wymienione urządzenia</div>
        <div className="metric"><strong>{apartments.some(item => item.completed === null) ? "Brak danych" : complete}</strong>Ukończone lokale</div>
      </div>
    </>
  );
}
