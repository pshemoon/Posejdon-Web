import ProjectWorkspace from "./project-workspace";

export default function Demo() {
  return (
    <>
      <div className="top"><header className="wrap"><a className="brand" href="../"><span className="mark" aria-hidden="true"></span>POSEJDON</a><a className="secondary" href="../">Strona główna</a></header></div>
      <main className="wrap dashboard">
        <h1>Panel demonstracyjny</h1>
        <ProjectWorkspace />
      </main>
    </>
  );
}
