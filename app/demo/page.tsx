export default function Demo() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a><a className="secondary" href="../">Strona główna</a></header></div>
      <main className="wrap dashboard">
        <h1>Panel demonstracyjny</h1>
        <p>Dane pojawią się po przygotowaniu zanonimizowanej realizacji.</p>
        <div className="dashboard-grid">
          <nav className="demo-menu" aria-label="Menu projektu">
            <a href="#pulpit">Pulpit</a>
            <a href="#lokalizacje">Lokalizacje</a>
            <a href="#monterzy">Monterzy</a>
            <a href="#dokumenty-demo">Dokumenty</a>
            <a href="#statystyki">Statystyki</a>
            <a href="#weryfikacja">Weryfikacja</a>
            <a href="#harmonogram">Harmonogram</a>
            <a href="#rozliczenia">Rozliczenia</a>
            <a href="#ustawienia">Ustawienia projektu</a>
          </nav>
          <div className="dashboard-content">
            <section id="pulpit" className="module" aria-labelledby="pulpit-tytul">
              <h2 id="pulpit-tytul">Postęp projektu</h2>
              <div className="metrics"><div className="metric"><strong>—</strong>Lokalizacje</div><div className="metric"><strong>—</strong>Wymienione urządzenia</div><div className="metric"><strong>—</strong>Do wymiany</div></div>
      <div className="actions"><a className="secondary" href="#lokalizacje">Przejdź do lokalizacji</a><a className="secondary" href="#dokumenty-demo">Przejdź do dokumentów</a></div>
            </section>
            <section id="lokalizacje" className="module" aria-labelledby="lokalizacje-tytul">
              <h2 id="lokalizacje-tytul">Lista lokalizacji</h2>
              <div className="table-wrap"><table><thead><tr><th>Miejscowość</th><th>Adres</th><th>Lokale</th><th>Postęp</th></tr></thead><tbody><tr><td colSpan={4}>Lista wypełni się po wczytaniu zanonimizowanej realizacji.</td></tr></tbody></table></div>
      <div className="actions"><a className="secondary" href="#dokumenty-demo">Przejdź do dokumentów</a></div>
            </section>
            <section id="monterzy" className="module" aria-labelledby="monterzy-tytul">
              <h2 id="monterzy-tytul">Zespół projektu</h2>
              <div className="table-wrap"><table><thead><tr><th>Login</th><th>Ranga</th><th>Status</th></tr></thead><tbody><tr><td colSpan={3}>Lista zespołu czeka na dane.</td></tr></tbody></table></div>
      <p>Tu supervisor będzie zarządzał kontami i zgłoszeniami o dołączenie.</p>
            </section>
            <section id="dokumenty-demo" className="module" aria-labelledby="dokumenty-demo-tytul">
              <h2 id="dokumenty-demo-tytul">Pobierz dokumenty</h2>
              <div className="document-scope"><label>Zakres<select><option>Cały projekt</option><option disabled>Wybrana lokalizacja</option><option disabled>Wybrane lokale</option></select></label><p>Wybór lokalizacji i lokali pojawi się po wczytaniu danych.</p></div>
      <fieldset><legend>Rodzaje plików</legend><div className="file-options"><label><input type="checkbox" /> Protokoły PDF</label>
      <label><input type="checkbox" /> Obmiar Excel</label>
      <label><input type="checkbox" /> Raport ze zdjęciami</label>
      <label><input type="checkbox" /> Raporty lokali</label>
      <label><input type="checkbox" /> Raporty skrócone</label>
      <label><input type="checkbox" /> Zdjęcia</label>
      <label><input type="checkbox" /> Nagrania</label></div></fieldset>
      <div className="actions"><button className="button" type="button" disabled>Pobierz wybrane</button><span>Brak plików do pobrania.</span></div>
            </section>
            <section id="statystyki" className="module" aria-labelledby="statystyki-tytul">
              <h2 id="statystyki-tytul">Wyniki prac</h2>
              <p>Filtry obejmą okres, lokalizację, montera i prace dodatkowe. Wyniki pojawią się po wczytaniu danych.</p>
            </section>
            <section id="weryfikacja" className="module" aria-labelledby="weryfikacja-tytul">
              <h2 id="weryfikacja-tytul">Weryfikacja danych</h2>
              <p>Tu supervisor będzie mógł porównać odczyty ze zdjęciami urządzeń i sprawdzić wykryte błędy.</p>
            </section>
            <section id="harmonogram" className="module" aria-labelledby="harmonogram-tytul">
              <h2 id="harmonogram-tytul">Terminy wymian</h2>
              <p>Tu pojawią się terminy wymian dla lokali.</p>
            </section>
            <section id="rozliczenia" className="module" aria-labelledby="rozliczenia-tytul">
              <h2 id="rozliczenia-tytul">Rozliczenia prac</h2>
              <p>Tu pojawią się zestawienia wykonanych wymian i prac dodatkowych.</p>
            </section>
            <section id="ustawienia" className="module" aria-labelledby="ustawienia-tytul">
              <h2 id="ustawienia-tytul">Ustawienia projektu</h2>
              <p>Dostęp do projektu, historia zmian i stan synchronizacji.</p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
