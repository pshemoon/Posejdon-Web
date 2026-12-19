"use client";

import { useEffect, useRef, useState } from "react";
import { documentKinds, fileUrl, readDemoProject } from "./project-data";
import type { DemoProject, DocumentKind } from "./project-data";

export default function ProjectWorkspace() {
  const [project, setProject] = useState<DemoProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [locationId, setLocationId] = useState("");
  const [apartmentId, setApartmentId] = useState("");
  const [documentLocation, setDocumentLocation] = useState("");
  const [documentApartment, setDocumentApartment] = useState("");
  const [selectedKinds, setSelectedKinds] = useState<DocumentKind[]>([]);
  const [packaging, setPackaging] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const apartmentButtons = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const controller = new AbortController();
    async function loadProject() {
      try {
        const response = await fetch("../demo-data/project.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Demo project unavailable");
        const data = readDemoProject(await response.json());
        if (!controller.signal.aborted) setProject(data);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadProject();
    return () => controller.abort();
  }, []);

  const locations = project?.locations ?? [];
  const documents = project?.documents ?? [];
  const activeLocation = locations.find(location => location.id === locationId);
  const activeApartment = activeLocation?.apartments.find(apartment => apartment.id === apartmentId);
  const activeDocumentLocation = locations.find(location => location.id === documentLocation);
  const allApartments = locations.flatMap(location => location.apartments);
  const installed = allApartments.reduce((total, apartment) => total + apartment.installed, 0);
  const hasPlan = allApartments.length > 0 && allApartments.every(apartment => apartment.planned !== null);
  const pending = allApartments.reduce((total, { planned, installed }) => total + (planned === null ? 0 : planned - installed), 0);
  const showsCompletion = locations.some(location => location.apartments.some(apartment => apartment.completed !== null));
  const available = documents.filter(document =>
    (!documentLocation || document.locationId === documentLocation) &&
    (!documentApartment || document.apartmentId === documentApartment),
  );
  const selected = available.filter(document => selectedKinds.includes(document.kind));
  const status = loading ? "Wczytuję realizację…" : loadError ?
    "Nie udało się wczytać realizacji. Odśwież stronę, aby spróbować ponownie." :
    "Zanonimizowana realizacja nie została jeszcze udostępniona.";

  function setDocumentScope(location: string, apartment = "") {
    setDocumentLocation(location);
    setDocumentApartment(apartment);
    setSelectedKinds([]);
    setDownloadError(false);
  }

  async function downloadSelected() {
    setDownloadError(false);
    if (selected.length === 0) return;
    setPackaging(true);
    try {
      async function loadFile(item: (typeof selected)[number]) {
        const response = await fetch(fileUrl(item));
        if (!response.ok) throw new Error("Demo document unavailable");
        return response.blob();
      }

      let blob: Blob;
      let filename: string;
      if (selected.length === 1) {
        blob = await loadFile(selected[0]);
        filename = selected[0].file;
      } else {
        const { default: JSZip } = await import("jszip");
        const archive = new JSZip();
        for (const item of selected) archive.file(item.file, await loadFile(item));
        blob = await archive.generateAsync({ type: "blob" });
        filename = "Posejdon-dokumenty.zip";
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
    } catch {
      setDownloadError(true);
    } finally {
      setPackaging(false);
    }
  }

  if (!project || locations.length === 0) {
    return (
      <div className="demo-empty">
        <p role="status">{status}</p>
        <a className="secondary" href="../#dokumenty">Zobacz dokumentację HydroMont</a>
      </div>
    );
  }

  return (
    <div className="dashboard-grid">
      <nav className="demo-menu" aria-label="Menu projektu">
        <a href="#pulpit">Pulpit</a>
        <a href="#lokalizacje">Lokalizacje</a>
        {documents.length > 0 && <a href="#dokumenty-demo">Dokumenty</a>}
      </nav>
      <div className="dashboard-content">
        <section id="pulpit" className="module" aria-labelledby="pulpit-tytul">
          <h2 id="pulpit-tytul">Postęp projektu</h2>
          <p>{project.name}</p>
          <div className="metrics">
            <div className="metric"><strong>{locations.length}</strong>Lokalizacje</div>
            <div className="metric"><strong>{installed}</strong>Wymienione urządzenia</div>
            {hasPlan ? <div className="metric"><strong>{pending}</strong>Do wymiany</div> :
              <div className="metric"><strong>{allApartments.length}</strong>Lokale w obmiarze</div>}
          </div>
          <div className="actions">
            <a className="secondary" href="#lokalizacje">Przejdź do lokalizacji</a>
            {documents.length > 0 && <a className="secondary" href="#dokumenty-demo">Przejdź do dokumentów</a>}
          </div>
        </section>

        <section id="lokalizacje" className="module" aria-labelledby="lokalizacje-tytul">
          <h2 id="lokalizacje-tytul">Lokalizacje</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Lokalizacja</th><th scope="col">Lokale w zestawieniu</th></tr></thead>
              <tbody>
                {locations.map(location => (
                  <tr key={location.id}>
                    <th scope="row">
                      <button className="text-button" type="button" aria-expanded={locationId === location.id}
                        onClick={() => { setLocationId(location.id); setApartmentId(""); }}>
                        {location.city}, {location.address}
                      </button>
                    </th>
                    <td>{location.apartments.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {activeLocation && (
            <section className="building" aria-labelledby="building-title">
              <div className="workspace-heading">
                <h3 id="building-title">{activeLocation.city}, {activeLocation.address}</h3>
                {documents.some(item => item.locationId === activeLocation.id) && (
                  <a className="secondary" href="#dokumenty-demo" onClick={() => setDocumentScope(activeLocation.id)}>
                    Pobierz dokumenty budynku
                  </a>
                )}
              </div>
              <div className="building-grid">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th scope="col">Lokal</th><th scope="col">Wymienione urządzenia</th>{showsCompletion && <th scope="col">Status</th>}</tr></thead>
                    <tbody>
                      {activeLocation.apartments.map(apartment => (
                        <tr key={apartment.id}>
                          <th scope="row">
                            <button className="text-button" type="button" aria-expanded={apartmentId === apartment.id}
                              ref={element => {
                                if (element) apartmentButtons.current.set(apartment.id, element);
                                else apartmentButtons.current.delete(apartment.id);
                              }}
                              onClick={() => setApartmentId(apartment.id)}>
                              Lokal {apartment.number}
                            </button>
                          </th>
                          <td>{apartment.installed}</td>
                          {showsCompletion && <td>{apartment.completed === null ? "Brak statusu" : apartment.completed ? "Ukończony" : "Do ukończenia"}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {activeLocation.apartments.length === 0 && <p>Brak lokali w tym budynku.</p>}
                </div>
                {activeApartment && (
                  <aside className="apartment-detail" aria-labelledby="apartment-title">
                    <div className="workspace-heading">
                      <h3 id="apartment-title">Lokal {activeApartment.number}</h3>
                      <button className="text-button" type="button" onClick={() => {
                        setApartmentId("");
                        apartmentButtons.current.get(activeApartment.id)?.focus();
                      }}>Zamknij szczegóły</button>
                    </div>
                    <p>Wymienione urządzenia: {activeApartment.installed}{activeApartment.planned !== null && ` / ${activeApartment.planned}`}</p>
                    {documents.some(item => item.locationId === activeLocation.id && item.apartmentId === activeApartment.id) && (
                      <a className="secondary" href="#dokumenty-demo"
                        onClick={() => setDocumentScope(activeLocation.id, activeApartment.id)}>Pobierz dokumenty lokalu</a>
                    )}
                  </aside>
                )}
              </div>
            </section>
          )}
        </section>

        {documents.length > 0 && (
          <section id="dokumenty-demo" className="module" aria-labelledby="dokumenty-demo-tytul">
            <h2 id="dokumenty-demo-tytul">Pobierz dokumenty</h2>
              <div className="document-scope">
                <label>Lokalizacja
                  <select value={documentLocation} disabled={packaging} onChange={event => setDocumentScope(event.target.value)}>
                    <option value="">Wszystkie lokalizacje</option>
                    {locations.map(location => <option key={location.id} value={location.id}>{location.city}, {location.address}</option>)}
                  </select>
                </label>
                {activeDocumentLocation && (
                  <label>Lokal
                    <select value={documentApartment} disabled={packaging}
                      onChange={event => setDocumentScope(documentLocation, event.target.value)}>
                      <option value="">Wszystkie lokale</option>
                      {activeDocumentLocation.apartments.map(apartment => <option key={apartment.id} value={apartment.id}>Lokal {apartment.number}</option>)}
                    </select>
                  </label>
                )}
              </div>
              {available.length === 0 ? <p>W tym zakresie nie ma dokumentów.</p> : (
                <>
                  <fieldset disabled={packaging}><legend>Rodzaje plików</legend>
                    <div className="file-options">
                      {(Object.keys(documentKinds) as DocumentKind[])
                        .filter(kind => available.some(document => document.kind === kind))
                        .map(kind => (
                          <label key={kind}>
                            <input type="checkbox" checked={selectedKinds.includes(kind)} onChange={event => {
                              setDownloadError(false);
                              setSelectedKinds(previous => event.target.checked ?
                                [...previous, kind] : previous.filter(value => value !== kind));
                            }} /> {documentKinds[kind]}
                          </label>
                        ))}
                    </div>
                  </fieldset>
                  <div className="actions">
                    <button className="button" type="button" disabled={selected.length === 0 || packaging}
                      onClick={() => void downloadSelected()}>
                      {packaging ? "Przygotowuję pobranie…" : "Pobierz wybrane"}
                    </button>
                    <span role="status">Wybrane pliki: {selected.length}</span>
                  </div>
                  {downloadError && <p role="alert">Nie udało się pobrać wybranych dokumentów. Spróbuj ponownie.</p>}
                </>
              )}
          </section>
        )}
      </div>
    </div>
  );
}
