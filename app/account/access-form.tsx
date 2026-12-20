"use client";

import { useState, type FormEvent } from "react";
import { webClient } from "./client";

export default function AccessForm({ register = false }: { register?: boolean }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const client = webClient();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || busy) return;
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    setBusy(true);
    setStatus("");
    try {
      if (register) {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: new URL("../panel/", window.location.href).href },
        });
        if (error) {
          setStatus("Nie udało się utworzyć konta. Sprawdź dane i spróbuj ponownie.");
        } else if (data.session) {
          window.location.assign("../panel/");
        } else {
          setStatus("Sprawdź skrzynkę i potwierdź adres e-mail. Dostęp do projektu wymaga osobnego przypisania.");
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) setStatus("Nie udało się zalogować. Sprawdź adres e-mail i hasło.");
        else window.location.assign("../panel/");
      }
    } catch {
      setStatus("Nie udało się połączyć. Spróbuj ponownie.");
    } finally {
      setBusy(false);
    }
  }

  return client ? (
    <form className="account-form" onSubmit={submit}>
      <label>E-mail<input type="email" name="email" autoComplete="email" required /></label>
      <label>Hasło<input type="password" name="password" autoComplete={register ? "new-password" : "current-password"}
        minLength={register ? 8 : undefined} required /></label>
      <button className="button" disabled={busy}>{register ? "Utwórz konto" : "Zaloguj się"}</button>
      {status && <p role="status">{status}</p>}
    </form>
  ) : (
    <p role="status">Ten podgląd pokazuje demo. Logowanie i rejestracja są dostępne po podłączeniu usługi kont.</p>
  );
}
