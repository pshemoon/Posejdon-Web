import { useEffect, useState } from "react";
import Team, { type TeamChange, type TeamMember } from "../panel/team";

const storageKey = "posejdon-demo-team-v1";
const examples = [
  { id: "demo-1", login: "Monter demo", role: 1 },
  { id: "demo-4", login: "Zarządca demo", role: 4 },
  { id: "demo-5", login: "Supervisor demo", role: 5 },
];

export default function DemoTeam() {
  const [members, setMembers] = useState<TeamMember[]>(examples);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setMembers(JSON.parse(saved));
    } catch { /* Demo storage is optional. */ }
  }, []);

  function store(next: TeamMember[]) {
    setMembers(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep current session. */ }
  }

  async function save(change: TeamChange) {
    const row = { ...change, id: change.id ?? crypto.randomUUID() };
    store(change.id ? members.map(member => member.id === row.id ? row : member) : [...members, row]);
  }

  return (
    <>
      <p>Przykładowe konta. Zmiany zapisują się w tej przeglądarce.</p>
      <Team members={members} maxRole={8} canEdit={() => true} onSave={save}
        onRemove={async id => { store(members.filter(member => member.id !== id)); }} />
    </>
  );
}
