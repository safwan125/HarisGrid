import Link from "next/link";
import Image from "next/image";
import { cloneElement, isValidElement, useId } from "react";
import { Button } from "@/components/ui/button";
import type { ReactNode, FormEvent, ComponentProps } from "react";
import { readable } from "./model";
export function Go({
  to,
  children,
  primary = false,
  className = "",
}: {
  to: string;
  children: ReactNode;
  primary?: boolean;
  className?: string;
}) {
  return (
    <Link
      className={"btn " + (primary ? "primary " : "") + className}
      href={to}
    >
      {children}
    </Link>
  );
}
export function Action({
  children,
  primary = false,
  ...p
}: ComponentProps<"button"> & { primary?: boolean }) {
  return (
    <Button
      {...p}
      type={p.type ?? "button"}
      variant={primary ? "primary" : "outline"}
      className={"btn " + (primary ? "primary " : "") + (p.className ?? "")}
    >
      {children}
    </Button>
  );
}
export function Label({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}
export function Icon({ name }: { name: string }) {
  return (
    <Image
      unoptimized
      className="trade-icon"
      alt=""
      src={"/icons/" + name + ".svg"}
      width="24"
      height="24"
    />
  );
}
export const tradeIcon: Record<string, string> = {
  Electrical: "zap",
  Plumbing: "wrench",
  Solar: "sun",
  Cooling: "wind",
  Carpentry: "hammer",
  Cleaning: "building",
  Appliances: "wrench",
  Painting: "hammer",
  Caregiving: "badge-check",
};
export function Header({
  home = false,
  links,
}: {
  home?: boolean;
  links?: ReactNode;
}) {
  return (
    <header className={"top " + (home ? "home-top" : "")}>
      <div className="top-inner">
        <Link href="/" className="wordmark" aria-label="HarisGrid home">
          HarisGrid
        </Link>
        <nav aria-label="Main navigation">
          {links ?? (
            <>
              <Link href="/customer/home">Find a worker</Link>
              <Link href="/customer/tracking">Bookings</Link>
            </>
          )}
        </nav>
        <Go to="/workspaces">
          <span className="wide-label">Switch workspace</span>
          <span className="short-label">Workspaces</span>
        </Go>
      </div>
    </header>
  );
}
export function Title({
  tag,
  title,
  sub,
}: {
  tag?: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="page-title">
      {tag && <Label>{tag}</Label>}
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}
export function Panel({
  title,
  label,
  tone = "",
  children,
  id,
}: {
  title?: string;
  label?: string;
  tone?: "" | "dark" | "sand";
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={"panel " + tone}>
      {label && <Label>{label}</Label>}
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function Row({
  title,
  detail,
  value,
  icon,
}: {
  title: ReactNode;
  detail?: ReactNode;
  value?: ReactNode;
  icon?: string;
}) {
  return (
    <div className="record">
      {icon && <Icon name={icon} />}
      <div>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </div>
      {value !== undefined && <span className="record-value">{value}</span>}
    </div>
  );
}
export function Pill({ value }: { value: string }) {
  return (
    <span
      className={
        "pill " +
        ([
          "approved",
          "paid",
          "available",
          "completed",
          "Ratified",
          "resolved",
          "Verified",
        ].includes(value)
          ? "good"
          : "")
      }
    >
      {readable(value)}
    </span>
  );
}
export function Actions({ children }: { children: ReactNode }) {
  return <div className="actions">{children}</div>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {isValidElement<{ id?: string; "aria-describedby"?: string }>(children)
        ? cloneElement(children, {
            id,
            "aria-describedby": hint ? id + "-hint" : undefined,
          })
        : children}
      {hint && <small id={id + "-hint"}>{hint}</small>}
    </div>
  );
}
export function Form({
  onSubmit,
  children,
}: {
  onSubmit: (
    values: Record<string, string>,
    form: HTMLFormElement,
  ) => void | Promise<unknown>;
  children: ReactNode;
}) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    void onSubmit(
      Object.fromEntries(new FormData(f)) as Record<string, string>,
      f,
    );
  }
  return (
    <form className="form" onSubmit={submit}>
      {children}
    </form>
  );
}
export function Metric({
  value,
  caption,
}: {
  value: ReactNode;
  caption: string;
}) {
  return (
    <div className="metric">
      <strong>{value}</strong>
      <span>{caption}</span>
    </div>
  );
}
