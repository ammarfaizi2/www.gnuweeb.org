import { API_URL, GROUP_ID } from "./constants";

export interface Media {
  url?: string;
  thumb?: string;
  render: string;
  format?: string;
  ext?: string;
  name?: string;
  size?: number;
  emoji?: string;
  w?: number;
  h?: number;
  stickerData?: string;
}

export interface Message {
  message_id: number;
  date: string;
  sender: { name: string; photo?: string } | null;
  sender_chat?: { title: string; photo?: string };
  content_type: string;
  text: string | null;
  media: Media | null;
  album: Media[];
  reply_to: {
    message_id: number;
    sender_name: string;
    snippet: string;
    deleted: boolean;
  } | null;
  forward: string | null;
  edited_at: string | null;
  deleted_at: string | null;
  service: { type: string } | null;
  service_type?: string;
  link_preview: {
    url: string;
    site?: string;
    title?: string;
    desc?: string;
    media?: Media;
  } | null;
  reactions: { emoji: string; count: number }[];
}

export function fileURL(path?: string) {
  return path?.startsWith("/files/") ? API_URL + path : undefined;
}

export function isTgs(media: Media) {
  return media.format === "tgs" || media.ext === "tgs" || media.render === "lottie";
}

export function serviceText(message: Message) {
  if (message.text) return message.text;
  const type = message.service?.type ?? message.service_type;
  switch (type) {
    case "chat_join_by_link":
    case "chat_join_by_request":
      return "joined the group";
    case "chat_add_members":
      return "added members";
    case "chat_delete_member":
      return "left or removed a member";
    case "chat_change_title":
      return "changed the group name";
    case "chat_change_photo":
      return "changed the group photo";
    case "chat_delete_photo":
      return "removed the group photo";
    default:
      return type?.replaceAll("_", " ") || "Group update";
  }
}

export async function getRecentMessages(): Promise<Message[] | null> {
  try {
    // Request the latest window so edits and deletions are refreshed too.
    const response = await fetch(`${API_URL}/api/chats/group/${GROUP_ID}/messages?limit=100`, {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return null;
    const { messages } = await response.json();
    if (!Array.isArray(messages)) return null;
    if (
      !messages.every(
        (m) =>
          Number.isSafeInteger(m?.message_id) &&
          typeof m.content_type === "string" &&
          typeof m.date === "string"
      )
    )
      return null;
    return messages.filter((m) => !m.deleted_at);
  } catch {
    return null;
  }
}
