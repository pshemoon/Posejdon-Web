export default function Register() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a></header></div>
      <main className="wrap entry">
        <h1>Utwórz konto</h1>
        <p>Rejestracja czeka na uruchomienie.</p>
      <dl className="account-roles">
        <dt>Supervisor</dt><dd>Utworzenie i aktywacja własnego projektu.</dd>
        <dt>Monter, zarządca lub koordynator</dt><dd>Zgłoszenie chęci dołączenia do istniejącego projektu.</dd>
        <dt>Tester</dt><dd>Podgląd panelu i dokumentacji w trybie demo.</dd>
      </dl>
        <div className="actions"><a className="button" href="../demo/">Wypróbuj demo</a><a className="secondary" href="../">Strona główna</a></div>
      </main>
    </>
  );
}
