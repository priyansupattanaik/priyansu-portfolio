import { handleChatRequest } from "../netlify/functions/chat/chat.js";

export const config = {
  runtime: "edge",
};

export default async function handler(request) {
  return handleChatRequest(request);
}
