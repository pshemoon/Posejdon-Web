import ProjectPanel from "./project-panel";

export default function Panel() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a><a href="../">Strona główna</a></header></div>
      <main className="wrap dashboard">
        <h1>Panel projektów</h1>
        <ProjectPanel />
      </main>
    </>
  );
}
