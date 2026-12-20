import AccessForm from "../account/access-form";

export default function Login() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a></header></div>
      <main className="wrap entry">
        <h1>Zaloguj się</h1>
        <AccessForm />
        <div className="actions"><a className="secondary" href="../register/">Utwórz konto</a><a href="../demo/">Wypróbuj demo</a><a href="../">Strona główna</a></div>
      </main>
    </>
  );
}
