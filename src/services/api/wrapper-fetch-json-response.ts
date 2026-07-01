import { FetchJsonResponse } from "./types/fetch-json-response";
import HTTP_CODES_ENUM from "./types/http-codes";

const NO_BODY_STATUSES = [
  HTTP_CODES_ENUM.NO_CONTENT,
  HTTP_CODES_ENUM.SERVICE_UNAVAILABLE,
  HTTP_CODES_ENUM.INTERNAL_SERVER_ERROR,
  HTTP_CODES_ENUM.GATEWAY_TIMEOUT,
];

async function wrapperFetchJsonResponse<T>(
  response: Response
): Promise<FetchJsonResponse<T>> {
  const status = response.status as FetchJsonResponse<T>["status"];

  if (NO_BODY_STATUSES.includes(status)) {
    return { status, data: undefined as never };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return { status, data: undefined as never };
  }

  try {
    const data = await response.json();
    return { status, data };
  } catch {
    return { status, data: undefined as never };
  }
}

export default wrapperFetchJsonResponse;
