import type {
  AdminMessageList,
  Message,
  MessageInput,
  MessageList,
} from "@shared/schemas";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function unwrap<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;

  if (!response.ok || data.success !== true) {
    throw new ApiError(
      typeof data.message === "string"
        ? data.message
        : "Error en el servidor.",
      response.status,
      (data.errors as Record<string, string> | undefined) ?? undefined,
    );
  }

  return data as T;
}

export async function fetchMessages(
  limit: number,
  offset: number,
): Promise<MessageList> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const response = await fetch(`/api/v1/messages?${params.toString()}`);
  return unwrap<MessageList>(response);
}

export async function submitMessage(input: MessageInput): Promise<Message> {
  const response = await fetch("/api/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await unwrap<{ entry: Message }>(response);
  return data.entry;
}

export async function fetchAdminMessages(
  token: string,
  limit: number,
  offset: number,
): Promise<AdminMessageList> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const response = await fetch(
    `/api/v1/admin/messages?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return unwrap<AdminMessageList>(response);
}

export async function deleteAdminMessage(
  token: string,
  id: number,
): Promise<void> {
  const response = await fetch(`/api/v1/admin/messages/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  await unwrap<{ success: true }>(response);
}
