"use client";

import { useState, type FormEvent } from "react";

export type TeamMember = { id: string; login: string; role: number };
export type TeamChange = { id: string | null; login: string; role: number };

const roles = [
  { value: 1, label: "Monter" },
  { value: 4, label: "Zarządca" },
  { value: 5, label: "Supervisor" },
  { value: 6, label: "Koordynator" },
  { value: 7, label: "Admin 1" },
];

export function roleLabel(value: number) {
  return roles.find(item => item.value === value)?.label ?? (value >= 8 ? `Admin ${value - 6}` : `Rola ${value}`);
}

export default function Team({
  members, canEdit, maxRole, onSave, onRemove,
}: {
  members: TeamMember[];
  canEdit: (member?: TeamMember) => boolean;
  maxRole: number;
  onSave: (change: TeamChange) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [form, setForm] = useState<TeamChange | null>(null);
  const [remove, setRemove] = useState<TeamMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const roleOptions = roles.filter(item => item.value < maxRole);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || busy) return;
    const login = form.login.trim();
    if (!login || members.some(member => member.id !== form.id && member.login.toLocaleLowerCase("pl") === login.toLocaleLowerCase("pl"))) {
      setStatus("Podaj unikalny login.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await onSave({ ...form, login });
      setForm(null);
      setStatus("Zapisano użytkownika.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Nie udało się zapisać użytkownika.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmRemove() {
    if (!remove || busy) return;
    setBusy(true);
    setStatus("");
    try {
      await onRemove(remove.id);
      setRemove(null);
      setStatus("Usunięto użytkownika z widoku aktywnych.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Nie udało się usunąć użytkownika.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {members.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Login</th><th scope="col">Rola</th>{canEdit() && <th scope="col">Akcje</th>}</tr></thead>
            <tbody>{members.map(member => (
              <tr key={member.id}>
                <th scope="row">{member.login}</th><td>{roleLabel(member.role)} ({member.role})</td>
                {canEdit() && <td><div className="team-actions">
                  {canEdit(member) && <>
                    <button className="text-button" type="button" disabled={busy} onClick={() => {
                      setRemove(null); setStatus(""); setForm(member);
                    }}>Edytuj {member.login}</button>
                    <button className="text-button" type="button" disabled={busy} onClick={() => {
                      setForm(null); setStatus(""); setRemove(member);
                    }}>Usuń {member.login}</button>
                  </>}
                </div></td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p>Brak aktywnych użytkowników.</p>}
      {canEdit() && roleOptions.length > 0 && !form && !remove && <p><button className="button" type="button" onClick={() => {
        setStatus(""); setForm({ id: null, login: "", role: 1 });
      }}>Dodaj użytkownika</button></p>}
      {form && <form className="team-form" onSubmit={save}>
        <h3>{form.id ? "Edytuj użytkownika" : "Dodaj użytkownika"}</h3>
        <label>Login<input autoComplete="off" maxLength={60} required disabled={busy} value={form.login}
          onChange={event => setForm({ ...form, login: event.target.value })} /></label>
        <label>Rola<select aria-label="Rola" disabled={busy} value={form.role} onChange={event => setForm({ ...form, role: Number(event.target.value) })}>
          {!roleOptions.some(item => item.value === form.role) && <option value={form.role}>{roleLabel(form.role)} ({form.role})</option>}
          {roleOptions.map(item => <option key={item.value} value={item.value}>{item.label} ({item.value})</option>)}
        </select></label>
        <div className="actions"><button className="button" disabled={busy}>Zapisz</button>
          <button className="text-button" type="button" disabled={busy} onClick={() => setForm(null)}>Anuluj</button></div>
      </form>}
      {remove && <div className="apartment-detail" role="group" aria-label="Potwierdzenie usunięcia">
        <p>Usunąć użytkownika {remove.login} z projektu?</p>
        <div className="actions"><button className="button" type="button" disabled={busy} onClick={() => void confirmRemove()}>Potwierdź usunięcie</button>
          <button className="text-button" type="button" disabled={busy} onClick={() => setRemove(null)}>Anuluj</button></div>
      </div>}
      {status && <p role="status">{status}</p>}
    </>
  );
}
