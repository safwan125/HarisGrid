"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Access from "./Access";
import {
  Discovery,
  CustomerDashboard,
  Payment,
  Support,
  Tracking,
} from "./Customers";
import {
  Credential,
  Earnings,
  Workday,
  WorkerDashboard,
  WorkerPassport,
} from "./Workers";
import {
  AdminDashboard,
  Allocation,
  Cases,
  Verification,
} from "./Administration";
import Dispatch from "./Dispatch";
import { Enterprise, Federation, Intelligence } from "./Network";
import {
  Action,
  Actions,
  Empty,
  Go,
  Header,
  Label,
  Panel,
  Row,
  Title,
} from "./ui";
import {
  api,
  homes,
  timeLabel,
  type Act,
  type Catalogue,
  type Session,
  type Passport,
  type Workspace,
  type Role,
  type ViewProps,
  type ActionResult,
} from "./model";
const paths: Record<Role, [string, string][]> = {
  customer: [
    ["Overview", "/customer/dashboard"],
    ["Find a worker", "/customer/home"],
    ["Track a visit", "/customer/tracking"],
    ["Booking charges", "/customer/payment"],
    ["Booking support", "/customer/support"],
  ],
  worker: [
    ["Overview", "/worker/dashboard"],
    ["Workday", "/worker/home"],
    ["Earnings and welfare", "/worker/earnings"],
    ["Skill passport", "/worker/passport"],
  ],
  admin: [
    ["Overview", "/admin/dashboard"],
    ["Verification", "/society/verification"],
    ["Employee checks", "/employee-verification"],
    ["Job allocation", "/society/allocation"],
    ["GeoDispatch", "/society/geo-dispatch"],
    ["Support and welfare", "/admin/cases"],
  ],
  federation: [
    ["Network overview", "/federation"],
    ["Workforce intelligence", "/federation/intelligence"],
  ],
  enterprise: [["Maintenance desk", "/enterprise"]],
};
const roleFor = (p: string): Role =>
  p.startsWith("/worker/")
    ? "worker"
    : p.startsWith("/customer/")
      ? "customer"
      : p.startsWith("/federation")
        ? "federation"
        : p.startsWith("/enterprise")
          ? "enterprise"
          : "admin";
function Informational({ styleguide = false }: { styleguide?: boolean }) {
  return (
    <>
      <Title
        tag="HarisGrid / Cooperative network"
        title={styleguide ? "Style guide" : "How the cooperative works"}
        sub={
          styleguide
            ? "The shared visual language for our workspaces."
            : "Local committees verify workers, oversee service standards and keep the share of each visit visible."
        }
      />
      {styleguide ? (
        <>
          <Panel title="Colour palette">
            <div className="swatches">
              {Object.entries({
                Canvas: "#F8F5EF",
                Paper: "#FFFDF9",
                Ink: "#242019",
                Copper: "#B25122",
                Cinnamon: "#923C18",
                Night: "#302821",
                Apricot: "#F8DEC7",
                Mint: "#DDEBDA",
              }).map(([n, c]) => (
                <div className="swatch" key={n}>
                  <i style={{ background: c }} />
                  <strong>{n}</strong>
                  <small>{c}</small>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Space Grotesk">
            <h1>Skilled hands.</h1>
            <h2>Closer to home.</h2>
            <Actions>
              <Go primary to="/customer/home">
                Find a worker
              </Go>
              <Go to="/workspaces">Switch workspace</Go>
            </Actions>
          </Panel>
        </>
      ) : (
        <div className="cols">
          <Panel title="From request to completion">
            <Row
              title="Choose your trade"
              detail="Compare verified members, request a visit and review the estimate."
            />
            <Row
              title="The worker decides"
              detail="Your society offers the visit to a qualified worker. Acceptance is recorded."
            />
            <Row
              title="Follow the visit"
              detail="Track arrival and completion, review the invoice and contact your society."
            />
            <Go primary to="/customer/home">
              Find a worker
            </Go>
          </Panel>
          <Panel tone="sand" title="Where the service base goes">
            <Row title="Worker labour" value="80%" />
            <Row title="Society operations" value="10%" />
            <Row title="Worker welfare" value="6%" />
            <Row title="Platform upkeep" value="4%" />
            <p>
              Travel goes to the worker. Tax is shown separately on the visit
              estimate.
            </p>
          </Panel>
        </div>
      )}
    </>
  );
}
function bodyFor(path: string, p: ViewProps) {
  switch (path) {
    case "/customer/dashboard":
      return <CustomerDashboard {...p} />;
    case "/customer/tracking":
      return <Tracking {...p} />;
    case "/customer/payment":
      return <Payment {...p} />;
    case "/customer/support":
      return <Support {...p} />;
    case "/worker/dashboard":
      return <WorkerDashboard {...p} />;
    case "/worker/home":
      return <Workday {...p} />;
    case "/worker/earnings":
      return <Earnings {...p} />;
    case "/worker/passport":
      return <WorkerPassport {...p} />;
    case "/admin/dashboard":
      return <AdminDashboard {...p} />;
    case "/society/verification":
      return <Verification key="membership" kind="membership" {...p} />;
    case "/employee-verification":
      return <Verification key="employee" kind="employee" {...p} />;
    case "/society/allocation":
      return <Allocation {...p} />;
    case "/society/geo-dispatch":
      return <Dispatch {...p} />;
    case "/admin/cases":
      return <Cases {...p} />;
    case "/federation":
      return <Federation {...p} />;
    case "/federation/intelligence":
      return <Intelligence {...p} />;
    case "/enterprise":
      return <Enterprise {...p} />;
    case "/notifications":
      return (
        <>
          <Title tag="Account" title="Notifications" />
          <Panel>
            {p.data.notices.length ? (
              <>
                <Action disabled={p.busy} onClick={() => p.act("notices", {})}>
                  Mark all as read
                </Action>
                {p.data.notices.map((n) => (
                  <Row
                    key={n.id}
                    title={n.title}
                    detail={n.body}
                    value={timeLabel(n.created_at)}
                  />
                ))}
              </>
            ) : (
              <Empty>No notifications yet.</Empty>
            )}
          </Panel>
        </>
      );
    default:
      return <Empty>This workspace is unavailable.</Empty>;
  }
}
export default function HarisGridApp() {
  const path = usePathname(),
    params = useSearchParams(),
    [session, setSession] = useState<Session | null>(null),
    [data, setData] = useState<Workspace | null>(null),
    [catalogue, setCat] = useState<Catalogue | null>(null),
    [passport, setPassport] = useState<Passport | null>(null),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState<{ msg: string; bad?: boolean } | null>(null),
    serial = useRef(0),
    inFlight = useRef(false);
  const isPublic = path === "/customer/home" || path.startsWith("/verify/"),
    isInfo = path === "/cooperative" || path === "/styleguide",
    chooser = path === "/workspaces",
    required = roleFor(path);
  const reloadSession = useCallback(async () => {
    setSession(await api<Session>("/api/session"));
  }, []);
  useEffect(() => {
    reloadSession().catch((e) => setErr(e.message));
  }, [reloadSession]);
  useEffect(() => {
    if (!isPublic) return;
    let live = true;
    setErr("");
    if (path.startsWith("/verify/")) {
      setPassport(null);
      api<Passport>(
        "/api/passports/" +
          encodeURIComponent(decodeURIComponent(path.slice(8))),
      )
        .then((v) => {
          if (live) setPassport(v);
        })
        .catch((e) => {
          if (live) setErr(e.message);
        });
    } else
      api<Catalogue>("/api/catalogue")
        .then((v) => {
          if (live) setCat(v);
        })
        .catch((e) => {
          if (live) setErr(e.message);
        });
    return () => {
      live = false;
    };
  }, [path, isPublic]);
  const contractId = path === "/enterprise" ? params.get("contract") : null;
  const load = useCallback(async () => {
    const n = ++serial.current;
    const v = await api<Workspace>(
      "/api/workspace" +
        (contractId ? "?contract=" + encodeURIComponent(contractId) : ""),
    );
    if (n === serial.current) setData(v);
  }, [contractId]);
  useEffect(() => {
    setErr("");
    setData(null);
    const invalidate = () => {
      serial.current += 1;
    };
    invalidate();
    if (!session?.user || isInfo || chooser || isPublic) return;
    let live = true;
    const refresh = () =>
      load().catch((e) => {
        if (live) setErr(e.message);
      });
    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && !inFlight.current)
        void refresh();
    }, 12000);
    window.addEventListener("focus", refresh);
    return () => {
      live = false;
      invalidate();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [session, path, load, isInfo, chooser, isPublic]);
  const act: Act = async (name, input) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setToast(null);
    const key = crypto.randomUUID();
    try {
      let r: ActionResult;
      try {
        r = await api<ActionResult>("/api/actions/" + name, "POST", input, key);
      } catch (e) {
        if (!(e instanceof TypeError)) throw e;
        r = await api<ActionResult>("/api/actions/" + name, "POST", input, key);
      }
      if (!isPublic) {
        try {
          await load();
        } catch {
          setErr("Your change was saved. Reload to get the latest records.");
        }
      }
      setToast({ msg: r.message });
      return r;
    } catch (e) {
      setToast({ msg: (e as Error).message, bad: true });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const status = toast && (
    <div
      role={toast.bad ? "alert" : "status"}
      className={"toast " + (toast.bad ? "error" : "notice")}
    >
      {toast.msg}
      <button
        type="button"
        aria-label="Dismiss message"
        onClick={() => setToast(null)}
      >
        ×
      </button>
    </div>
  );
  if (isInfo)
    return (
      <>
        <Header />
        <main id="main" className="plain">
          <Informational styleguide={path === "/styleguide"} />
        </main>
      </>
    );
  const loading = <p role="status">Opening workspace…</p>,
    failure = err && (
      <div role="alert" className="error">
        {err}{" "}
        <button
          type="button"
          className="text-link"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    );
  if (isPublic)
    return (
      <>
        <Header />
        <main id="main" className="plain">
          {failure}
          {path === "/customer/home" ? (
            catalogue ? (
              <Discovery
                catalogue={catalogue}
                user={session?.user ?? null}
                act={act}
                busy={busy}
              />
            ) : (
              !err && loading
            )
          ) : passport ? (
            <Credential record={passport} publicView />
          ) : (
            !err && loading
          )}
        </main>
        {status}
      </>
    );
  if (!session)
    return (
      <>
        <Header />
        <main id="main" className="plain">
          {failure || loading}
        </main>
      </>
    );
  if (
    chooser ||
    !session.user ||
    (path !== "/notifications" &&
      session.user.role !== required &&
      !(
        session.user.code === "platform_admin" &&
        ["federation", "enterprise"].includes(required)
      ))
  ) {
    const role = params.get("role") as Role | null,
      raw = params.get("next"),
      back =
        raw &&
        raw.startsWith("/") &&
        !raw.startsWith("//") &&
        !raw.includes("\\")
          ? raw
          : undefined;
    return (
      <Access
        session={session}
        requested={
          chooser
            ? role && Object.hasOwn(homes, role)
              ? role
              : undefined
            : path === "/notifications"
              ? undefined
              : required
        }
        back={
          chooser ? back : path + (params.size ? "?" + params.toString() : "")
        }
        onSession={reloadSession}
      />
    );
  }
  const u = session.user,
    menu = [
      ...paths[u.role],
      ...(u.code === "platform_admin"
        ? [...paths.federation, ...paths.enterprise]
        : []),
      ["Notifications", "/notifications"],
    ],
    nav = menu.map(([name, to]) => (
      <Link
        href={to}
        key={to}
        aria-current={path === to ? "page" : undefined}
        className={path === to ? "active" : ""}
      >
        {name}
      </Link>
    ));
  return (
    <>
      <Header links={<Link href={homes[u.role]}>{u.name}</Link>} />
      <details className="mobile-nav">
        <summary>
          {u.role[0].toUpperCase() + u.role.slice(1)} workspace menu
        </summary>
        <nav aria-label="Workspace navigation">{nav}</nav>
      </details>
      <div className="workspace">
        <aside className="sidebar">
          <Label>{u.role} workspace</Label>
          <h2>Overview</h2>
          <nav aria-label="Workspace navigation">{nav}</nav>
          <div className="nav-foot">
            <small>{u.name}</small>
            {u.demo && <small>Local demo account</small>}
            <Link href="/workspaces" className="text-link">
              Account and sign out
            </Link>
          </div>
        </aside>
        <main id="main" className="content">
          {failure}
          {data && data.user.id === u.id
            ? bodyFor(path, { data, act, busy })
            : !err && loading}
        </main>
      </div>
      {status}
    </>
  );
}
