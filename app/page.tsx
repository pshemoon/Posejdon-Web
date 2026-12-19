export default function Home() {
  return (
    <>
      <div className="top" id="gora"><header className="wrap"><a className="brand" href="#gora"><span className="mark" aria-hidden="true"></span>POSEJDON</a><nav aria-label="Menu główne"><a href="#proces">Jak to działa</a><a href="#dokumenty">Dokumentacja</a><a href="#pobierz">Pobierz HydroMont</a><a href="./login/">Zaloguj się</a><a href="./register/">Utwórz konto</a></nav></header></div>
      <main>
      <section className="hero" aria-labelledby="tytul"><div className="wrap hero-grid">
      <div><p className="eyebrow">Dla firm montażowych</p><h1 id="tytul">Wymiana urządzeń.<em>Od odczytu do obmiaru.</em></h1><p className="lead">Prowadź wymiany wodomierzy i ciepłomierzy w budynkach wielolokalowych. Zbieraj dane w aplikacji HydroMont i przygotowuj dokumentację dla administracji.</p><div className="actions"><a className="button" href="./demo/">Wypróbuj demo</a><a className="secondary" href="#proces">Jak to działa</a></div></div>
      <figure>
        <div className="preview"><header>Posejdon Web <span>Podgląd panelu</span></header>
          <div className="preview-body">
            <h2>Postęp wymian</h2>
            <p>Wszystkie lokalizacje projektu</p>
            <div className="metrics">
              <div className="metric"><strong>—</strong>Wymienione</div>
              <div className="metric"><strong>—</strong>Do wymiany</div>
            </div>
            <div className="row"><span>Lokalizacje ukończone</span><b>—</b></div>
            <div className="row"><span>Lokalizacje w trakcie</span><b>—</b></div>
          </div>
        </div>
        <figcaption>Dane pojawią się po przygotowaniu zanonimizowanej realizacji.</figcaption>
      </figure>
      </div></section>
      <section id="proces" className="section"><div className="wrap"><p className="eyebrow">Przebieg realizacji</p><h2>Od pracy w lokalu<br />do rozliczenia budynku</h2><div className="steps">
      <article className="step"><h3>Montaż w terenie</h3><p>Monter zapisuje w aplikacji HydroMont numery i odczyty urządzeń, zdjęcia oraz wykonane prace dodatkowe.</p></article>
      <article className="step"><h3>Kontrola postępu</h3><p>Koordynator sprawdza statystyki według okresu, lokalizacji, montera i rodzaju prac dodatkowych.</p></article>
      <article className="step"><h3>Rozliczenie prac</h3><p>Po zakończeniu wymian zespół przygotowuje protokoły PDF i obmiar Excel dla lokalizacji.</p></article>
      </div></div></section>
      <section id="dokumenty" className="section"><div className="wrap docs"><div><p className="eyebrow">Dokumentacja</p><h2>Dane do odbioru i rozliczenia</h2></div><div>
      <details className="doc" open><summary>Protokoły PDF</summary><p>Dokumentacja wymiany urządzeń w lokalu do przekazania administracji.</p></details>
      <details className="doc"><summary>Raport ze zdjęciami</summary><p>Raport z dokumentacją fotograficzną zebraną podczas prac.</p></details>
      <details className="doc"><summary>Obmiar Excel</summary><p>Zestawienie dla lokalizacji z datami wykonania, numerami urządzeń, odczytami i podsumowaniem prac dodatkowych.</p></details>
      </div></div></section>
      <section id="pobierz" className="section"><div className="wrap docs">
        <h2>Pobierz HydroMont</h2>
        <p>Publiczny link do APK pojawi się po udostępnieniu zatwierdzonej wersji.</p>
      </div></section>
      </main>
      <div className="foot"><footer className="wrap"><a className="brand" href="#gora">POSEJDON</a><span>HydroMont · aplikacja dla monterów</span></footer></div>
    </>
  );
}
