export type ChatEnvironment = (name: string) => string;

export type ChatRequestOptions = {
  getEnv?: ChatEnvironment;
  fetchImpl?: typeof fetch;
};

export declare function handleChatRequest(
  request: Request,
  options?: ChatRequestOptions,
): Promise<Response>;

export declare function _resetRateLimitForTests(): void;

declare const handler: typeof handleChatRequest;
export default handler;
