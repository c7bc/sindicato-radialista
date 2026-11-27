import type { ComponentProps } from "react";
import Link from "next/link";
import clsx from "clsx";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: "solid" | "outline";
};

export function ButtonLink({ variant = "solid", children, className, ...props }: ButtonLinkProps) {
  const base =
    "group relative inline-flex h-max cursor-pointer items-center justify-center whitespace-nowrap px-5 py-3 text-md font-semibold transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2";

  const variants = {
    solid:
      "bg-brand-600 text-white shadow-xs-skeumorphic ring-1 ring-transparent hover:bg-brand-700",
    outline:
      "bg-transparent text-brand-600 ring-1 ring-inset ring-brand-600 hover:bg-brand-50",
  };

  return (
    <Link {...props} className={clsx(base, variants[variant], className)}>
      {children}
    </Link>
  );
}
