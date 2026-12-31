export type Status = "todo" | "in_progress" | "done";

export const STATUS_LABEL: Record<Status, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

export type User = { id: number; name: string };

export type TaskInput = {
  title: string;
  description: string;
  status: Status;
  deadline: string;
  assignee_id: number | null;
};

export type Task = TaskInput & { id: number; assignee: User | null };