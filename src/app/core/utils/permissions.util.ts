import type { SessionData } from '../services/session.service';

function addPermissionEntries(target: Set<string>, entries: unknown): void {
  if (!Array.isArray(entries)) {
    return;
  }

  for (const entry of entries) {
    if (typeof entry === 'string') {
      const slug = entry.trim();
      if (slug) {
        target.add(slug);
      }
      continue;
    }

    if (entry && typeof entry === 'object') {
      const candidate =
        (entry as { per?: { per_slug?: unknown }; per_slug?: unknown; slug?: unknown }).per?.per_slug ??
        (entry as { per_slug?: unknown }).per_slug ??
        (entry as { slug?: unknown }).slug;

      if (typeof candidate === 'string') {
        const slug = candidate.trim();
        if (slug) {
          target.add(slug);
        }
      }
    }
  }
}

function hasCompanyRoleOrPermissionData(company: any): boolean {
  if (!company || typeof company !== 'object') {
    return false;
  }
  return (
    (Array.isArray(company.roles) && company.roles.length > 0) ||
    (Array.isArray(company.permissions) && company.permissions.length > 0)
  );
}

function findEnrichedCompanyInSession(session: SessionData, cmpUuid: string): any | null {
  const candidates: any[] = [];

  if (session.company && typeof session.company === 'object') {
    candidates.push(session.company);
  }
  if (Array.isArray(session.identity?.companies)) {
    candidates.push(...session.identity.companies);
  }

  const matchingWithRoles = candidates.find(
    (company) => company?.cmp_uuid === cmpUuid && hasCompanyRoleOrPermissionData(company)
  );
  if (matchingWithRoles) {
    return matchingWithRoles;
  }

  return candidates.find((company) => company?.cmp_uuid === cmpUuid) ?? null;
}

function resolveActiveCompany(session: SessionData, selectedCompany?: any): any | null {
  const firstIdentityCompany =
    Array.isArray(session.identity?.companies) ? session.identity.companies[0] : null;

  if (selectedCompany && typeof selectedCompany === 'object') {
    if (hasCompanyRoleOrPermissionData(selectedCompany)) {
      return selectedCompany;
    }

    if (selectedCompany.cmp_uuid) {
      const enriched = findEnrichedCompanyInSession(session, selectedCompany.cmp_uuid);
      if (enriched) {
        return enriched;
      }
      return selectedCompany;
    }
  }

  if (session.company && typeof session.company === 'object') {
    if (hasCompanyRoleOrPermissionData(session.company)) {
      return session.company;
    }
    if (session.company.cmp_uuid) {
      const enriched = findEnrichedCompanyInSession(session, session.company.cmp_uuid);
      if (enriched) {
        return enriched;
      }
    }
    return session.company;
  }

  return firstIdentityCompany ?? null;
}

/**
 * Single source of truth for extracting RBAC permission slugs from session state
 * and the currently selected company context.
 */
export function extractPermissionsFromSession(
  session: SessionData | null | undefined,
  selectedCompany?: any
): Set<string> {
  const permissions = new Set<string>();

  if (!session) {
    return permissions;
  }

  const activeCompany = resolveActiveCompany(session, selectedCompany);

  if (activeCompany) {
    if (Array.isArray(activeCompany.roles)) {
      for (const role of activeCompany.roles) {
        addPermissionEntries(permissions, role?.rolpers);
        addPermissionEntries(permissions, role?.permissions);
      }
    }
    addPermissionEntries(permissions, activeCompany.permissions);
  }

  addPermissionEntries(permissions, session.identity?.permissions);

  return permissions;
}
