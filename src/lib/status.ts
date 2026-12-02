export const PROJECT_STATUS_LABELS: Record<string, string> = {
  open: "باز",
  in_progress: "در حال انجام",
  pending_review: "در انتظار بررسی",
  revision_requested: "در انتظار اصلاح",
  disputed: "مورد اختلاف",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
  closed: "بسته‌شده",
};

export function getProjectStatusLabel(status: string): string {
  return PROJECT_STATUS_LABELS[status] || status;
}
