/** One line of the morning digest, for example "09:30  Call the printer company". */
export function digestLine(text: string, dueAt: string): string {
  return `${new Date(dueAt).toISOString().slice(11, 16)}  ${text}`;
}
