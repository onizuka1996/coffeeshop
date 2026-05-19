import { clsx } from "clsx";

export function Container(props: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div className={clsx("mx-auto w-full max-w-6xl px-4", props.className)}>
      {props.children}
    </div>
  );
}

export function Card(
  props: React.PropsWithChildren<{ className?: string; as?: keyof JSX.IntrinsicElements }>
) {
  const Tag = (props.as ?? "div") as any;
  return (
    <Tag
      className={clsx(
        "rounded-2xl border border-coffee-200/70 bg-white/80 shadow-sm backdrop-blur",
        props.className
      )}
    >
      {props.children}
    </Tag>
  );
}

export function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }
) {
  const { className, variant = "primary", ...rest } = props;
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition active:translate-y-px disabled:opacity-60";
  const styles =
    variant === "primary"
      ? "bg-coffee-700 text-white hover:bg-coffee-800"
      : "bg-transparent text-coffee-800 hover:bg-coffee-50";
  return <button className={clsx(base, styles, className)} {...rest} />;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return (
    <input
      className={clsx(
        "h-11 w-full rounded-xl border border-coffee-200 bg-white px-3 text-sm outline-none ring-coffee-300 focus:ring-4",
        className
      )}
      {...rest}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className, ...rest } = props;
  return (
    <textarea
      className={clsx(
        "min-h-28 w-full rounded-xl border border-coffee-200 bg-white px-3 py-2 text-sm outline-none ring-coffee-300 focus:ring-4",
        className
      )}
      {...rest}
    />
  );
}

export function Label(props: React.LabelHTMLAttributes<HTMLLabelElement>) {
  const { className, ...rest } = props;
  return <label className={clsx("text-sm font-semibold text-coffee-900", className)} {...rest} />;
}

