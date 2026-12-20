"use client";

import { useEffect, useState } from "react";
import { webClient } from "../account/client";
import ProjectWorkspace from "../demo/project-workspace";
import type { DemoLocation } from "../demo/project-data";
import Team, { roleLabel, type TeamChange, type TeamMember } from "./team";

type Project = { id: string; name: string; role: number };
type ProjectData = { role: number; locations: DemoLocation[]; team: TeamMember[] };

export default function ProjectPanel() {
  const client = webClient();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [projectId, setProjectId] = useState("");
  const [snapshot, setSnapshot] = useState<{ projectId: string; data: ProjectData } | null>(null);
  const [error, setError] = useState("");
  const active = projects?.find(project => project.id === projectId);
  const detail = snapshot?.projectId === projectId ? snapshot.data : null;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) setSignedIn(Boolean(session));
    });
    return () => { cancelled = true; subscription.subscription.unsubscribe(); };
  }, [client]);

  useEffect(() => {
    if (!signedIn || !client) return;
    let cancelled = false;
    void client.rpc("posejdon_web_projects").then(({ data, error }) => {
      if (cancelled) return;
      if (error || !Array.isArray(data)) {
        setError("Nie udało się odczytać dostępnych projektów.");
        return;
      }
      setProjects(data);
      setProjectId(data[0]?.id ?? "");
    });
    return () => { cancelled = true; };
  }, [client, signedIn]);

  const permitted = (active?.role ?? 0) >= 4;
  useEffect(() => {
    if (!client || !signedIn || !projectId || !permitted) return;
    let cancelled = false;
    void client.rpc("posejdon_web_project", { p_project_id: projectId }).then(({ data, error }) => {
      if (cancelled) return;
      if (error || !data) setError("Nie udało się wczytać projektu.");
      else setSnapshot({ projectId, data });
    });
    return () => { cancelled = true; };
  }, [client, signedIn, projectId, permitted]);

  async function save(change: TeamChange, remove = false) {
    if (!client || !detail) throw new Error("Projekt jest niedostępny.");
    const { error } = await client.rpc("posejdon_web_save_monter", {
      p_project_id: projectId, p_monter_id: change.id, p_login: change.login,
      p_role: change.role, p_remove: remove,
    });
    if (error) {
      if (error.code === "23505") throw new Error("Ten login jest już zajęty w projekcie.");
      throw new Error("Nie udało się zapisać zmiany. Sprawdź uprawnienia i spróbuj ponownie.");
    }
    const refreshed = await client.rpc("posejdon_web_project", { p_project_id: projectId });
    if (refreshed.error || !refreshed.data) throw new Error("Zapisano zmianę. Odśwież stronę, aby zobaczyć listę.");
    setSnapshot({ projectId, data: refreshed.data });
  }

  if (!client) return <p role="status">Usługa logowania nie jest podłączona w tym podglądzie. <a href="../demo/">Otwórz demo</a>.</p>;
  if (signedIn === null) return <p role="status">Sprawdzam sesję…</p>;
  if (!signedIn) return <p><a className="button" href="../login/">Zaloguj się</a></p>;

  return (
    <>
      <div className="actions">
        {Boolean(projects?.length) && <label>Projekt <select value={projectId} onChange={event => {
          setSnapshot(null); setProjectId(event.target.value); setError("");
        }}>
          {projects?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>}
        <button className="text-button" onClick={async () => {
          const result = await client.auth.signOut();
          if (!result.error) {
            setSnapshot(null); setProjects(null); setError(""); setProjectId(""); setSignedIn(false);
            window.location.assign("../");
          } else setError("Nie udało się zakończyć sesji.");
        }}>Wyloguj</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!projects && !error && <p role="status">Wczytuję projekty…</p>}
      {projects?.length === 0 && <p>To konto czeka na przypisanie do projektu przez administratora.</p>}
      {active && <p className="panel-summary">Rola w projekcie: {roleLabel(active.role)} ({active.role})</p>}
      {active && !permitted && <p>Panel służy do obsługi administracyjnej. Prace montażowe wykonasz w HydroMont.</p>}
      {active && permitted && !detail && !error && <p role="status">Wczytuję projekt…</p>}
      {active && detail && <ProjectWorkspace key={projectId} configuredProject={{name: active.name, locations: detail.locations, documents: []}}
        team={<Team members={detail.team} maxRole={detail.role}
          canEdit={member => detail.role >= 5 && (!member || member.role < detail.role)}
          onSave={save} onRemove={async id => save({ id, login: "", role: 0 }, true)} />} />}
    </>
  );
}
