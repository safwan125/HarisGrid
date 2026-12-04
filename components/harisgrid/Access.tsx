"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Action,
  Actions,
  Field,
  Form,
  Go,
  Header,
  Panel,
  Row,
  Title,
} from "./ui";
import { api, homes, type Role, type Session, type User } from "./model";
const names: Record<Role, string> = {
  customer: "Customer",
  worker: "Worker",
  admin: "Admin",
  federation: "Federation",
  enterprise: "Enterprise",
};
const notes: Record<Role, string> = {
  customer: "Book a service, track a visit and see your charges.",
  worker: "Review offers, manage your workday and share your skill passport.",
  admin: "Review membership, employee evidence and the dispatch queue.",
  federation: "Plan workforce capacity and review cooperative policy.",
  enterprise: "Coordinate maintenance teams across your facilities.",
};
export default function Access({
  session,
  requested,
  back,
  onSession,
}: {
  session: Session;
  requested?: Role;
  back?: string;
  onSession: () => Promise<void>;
}) {
  const router = useRouter(),
    [tab, setTab] = useState("login"),
    [role, setRole] = useState("customer"),
    [worker, setWorker] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function sign(mode: string, values: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await api<{ user: User }>(
        "/api/auth/" + mode,
        "POST",
        values,
      );
      await onSession();
      router.push(
        back &&
          (!requested ||
            res.user.role === requested ||
            (res.user.code === "platform_admin" &&
              ["federation", "enterprise"].includes(requested)))
          ? back
          : homes[res.user.role],
      );
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main id="main" className="plain">
        <Title
          tag="HarisGrid"
          title={
            requested
              ? "Open the " + names[requested].toLowerCase() + " workspace"
              : "Choose your workspace"
          }
          sub="Open the tools for your role in the cooperative."
        />
        <div className="cols">
          <div className="stack">
            {session.demo && (
              <Panel title="Explore the local demo" label="Sample accounts">
                <p>
                  Choose a role to try the cooperative with sample records.
                  Changes are saved on this laptop.
                </p>
                {(requested ? [requested] : (Object.keys(names) as Role[])).map(
                  (r) => (
                    <div key={r}>
                      <Row
                        title={
                          names[r] +
                          (r === "federation"
                            ? " overview"
                            : r === "enterprise"
                              ? " maintenance"
                              : " dashboard")
                        }
                        detail={notes[r]}
                      />
                      {r === "worker" && (
                        <Field label="Worker">
                          <select
                            value={worker}
                            onChange={(e) => setWorker(e.target.value)}
                          >
                            <option value="">
                              Ramesh Kumar Sharma · default
                            </option>
                            {session.workers.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} · {w.code}
                              </option>
                            ))}
                          </select>
                        </Field>
                      )}
                      <Action
                        primary={r === requested || r === "customer"}
                        disabled={busy}
                        onClick={() =>
                          sign("demo", {
                            role: r,
                            ...(r === "worker" && worker ? { worker } : {}),
                          })
                        }
                      >
                        Open {r} demo
                      </Action>
                    </div>
                  ),
                )}
              </Panel>
            )}
            {session.user && (
              <Panel label="Current account" title={session.user.name}>
                <Actions>
                  <Go primary to={homes[session.user.role]}>
                    My dashboard
                  </Go>
                  <Action
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await api("/api/auth/logout", "POST");
                        await onSession();
                      } catch (e) {
                        setError((e as Error).message);
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Sign out
                  </Action>
                </Actions>
              </Panel>
            )}
          </div>
          <Panel title={tab === "login" ? "Sign in" : "Create your account"}>
            <div className="tabs">
              <button
                type="button"
                aria-pressed={tab === "login"}
                onClick={() => setTab("login")}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={tab === "register"}
                onClick={() => setTab("register")}
              >
                Register
              </button>
            </div>
            <Form onSubmit={(v) => sign(tab, v)}>
              {tab === "register" && (
                <>
                  <Field label="Full name">
                    <input
                      name="name"
                      required
                      maxLength={100}
                      autoComplete="name"
                    />
                  </Field>
                  <Field label="Account type">
                    <select
                      name="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="customer">Customer</option>
                      <option value="worker">
                        Worker applying for membership
                      </option>
                    </select>
                  </Field>
                  {role === "worker" && (
                    <>
                      <Field label="Society city">
                        <select name="city">
                          {[
                            "Bengaluru",
                            "Pune",
                            "Mumbai",
                            "Kochi",
                            "New Delhi",
                          ].map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Primary trade">
                        <select name="trade">
                          {[
                            "Electrical",
                            "Plumbing",
                            "Cooling",
                            "Solar",
                            "Cleaning",
                            "Carpentry",
                            "Appliances",
                            "Painting",
                            "Caregiving",
                          ].map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </Field>
                    </>
                  )}
                </>
              )}
              <Field label="Email">
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </Field>
              <Field
                label="Password"
                hint={
                  tab === "register" ? "Use at least 10 characters." : undefined
                }
              >
                <input
                  name="password"
                  type="password"
                  required
                  minLength={tab === "register" ? 10 : 1}
                  maxLength={256}
                  autoComplete={
                    tab === "register" ? "new-password" : "current-password"
                  }
                />
              </Field>
              <Action primary type="submit" disabled={busy}>
                {tab === "login" ? "Sign in" : "Create account"}
              </Action>
            </Form>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
          </Panel>
        </div>
      </main>
    </>
  );
}
