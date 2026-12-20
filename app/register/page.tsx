import AccessForm from "../account/access-form";

export default function Register() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a></header></div>
      <main className="wrap entry">
        <h1>Utwórz konto</h1>
        <p>Jedno konto Web obsługuje projekty, do których otrzymasz dostęp.</p>
        <AccessForm register />
        <div className="actions"><a className="secondary" href="../login/">Zaloguj się</a><a href="../demo/">Wypróbuj demo</a><a href="../">Strona główna</a></div>
      </main>
    </>
  );
}
