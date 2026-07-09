import { type TeamRole } from "@/lib/generated/prisma";

export type PermissionAction =
  | "manageBilling"
  | "inviteMembers"
  | "changeMemberRoles"
  | "createBoard"
  | "archiveBoard"
  | "createSprint"
  | "startSprint"
  | "completeSprint"
  | "setWipLimit"
  | "createTask"
  | "editTask"
  | "moveTask"
  | "archiveTask"
  | "importExport"
  | "viewDashboard";

type PermissionContext = {
  isAssignee?: boolean;
};

const adminAndManagerActions = new Set<PermissionAction>([
  "createBoard",
  "archiveBoard",
  "createSprint",
  "startSprint",
  "completeSprint",
  "setWipLimit",
  "editTask",
  "moveTask",
  "archiveTask",
  "importExport",
  "viewDashboard",
]);

export function hasPermission(
  role: TeamRole,
  action: PermissionAction,
  context: PermissionContext = {}
): boolean {
  if (role === "ADMIN") {
    return true;
  }

  if (role === "MANAGER") {
    return adminAndManagerActions.has(action) || action === "createTask";
  }

  if (action === "createTask" || action === "viewDashboard") {
    return true;
  }

  if (action === "editTask" || action === "moveTask" || action === "archiveTask") {
    return context.isAssignee === true;
  }

  return false;
}

export function assertPermission(
  role: TeamRole,
  action: PermissionAction,
  context?: PermissionContext
): { success: true } | { success: false; error: string } {
  if (hasPermission(role, action, context)) {
    return { success: true };
  }

  return {
    success: false,
    error: "You don't have permission to do that.",
  };
}
