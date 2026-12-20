export default function Download() {
  const configured = process.env.NEXT_PUBLIC_HYDROMONT_APK_URL;
  const apk = configured?.startsWith("https://") ? configured : null;

  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a></header></div>
      <main className="wrap entry">
        <h1>Pobierz HydroMont</h1>
        {apk ? <p><a className="button" href={apk}>Pobierz APK</a></p> : <p>Publiczne pobranie będzie dostępne po wskazaniu zatwierdzonego APK.</p>}
        <div className="actions"><a className="secondary" href="../demo/">Wypróbuj demo</a><a href="../">Strona główna</a></div>
      </main>
    </>
  );
}
