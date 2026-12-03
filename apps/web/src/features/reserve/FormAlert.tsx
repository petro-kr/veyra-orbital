import { type ReactNode } from 'react';

/** A boxed message for problems that belong to no single field. Announced on appear. */
export function FormAlert({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-md border border-danger/40 bg-danger/5 p-5 text-left"
    >
      <p className="text-ui font-medium text-bone">{title}</p>
      {children}
    </div>
  );
}
