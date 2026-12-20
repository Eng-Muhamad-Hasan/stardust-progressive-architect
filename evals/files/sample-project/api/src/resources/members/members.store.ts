import { randomUUID } from 'node:crypto';

export const MEMBER_ROLES = ['owner', 'maintainer', 'contributor'] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  active: boolean;
  createdAt: string;
}

export interface NewMember {
  name: string;
  email: string;
  role: MemberRole;
}

export interface MemberPatch {
  name?: string;
  role?: MemberRole;
  active?: boolean;
}

const rows = new Map<string, Member>();

export function list(): Member[] {
  return [...rows.values()];
}

export function find(id: string): Member | undefined {
  return rows.get(id);
}

export function insert(input: NewMember): Member {
  const member: Member = {
    id: randomUUID(),
    name: input.name,
    email: input.email,
    role: input.role,
    active: true,
    createdAt: new Date().toISOString(),
  };
  rows.set(member.id, member);
  return member;
}

export function update(id: string, patch: MemberPatch): Member | undefined {
  const current = rows.get(id);
  if (!current) return undefined;
  const next: Member = { ...current, ...patch };
  rows.set(id, next);
  return next;
}

export function reset(): void {
  rows.clear();
}
