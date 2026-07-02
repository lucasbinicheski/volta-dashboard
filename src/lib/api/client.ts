import type { z } from "zod";
import { getAccessToken } from "@/store/auth-store";
import { apiErrorSchema } from "./schemas";

type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

type ApiFetchOptions<TSchema extends z.ZodType> = Omit<
  RequestInit,
  "body"
> & {
  body?: unknown;
  query?: QueryParams;
  schema: TSchema;
};

type ApiFormDataFetchOptions<TSchema extends z.ZodType> = Omit<
  RequestInit,
  "body"
> & {
  body: FormData;
  query?: QueryParams;
  schema: TSchema;
};

export type ApiErrorPayload = z.infer<typeof apiErrorSchema>;

export class ApiError extends Error {
  statusCode: number;
  error?: string;
  details: ApiErrorPayload;

  constructor(payload: ApiErrorPayload) {
    super(formatApiMessage(payload.message));
    this.name = "ApiError";
    this.statusCode = payload.statusCode;
    this.error = payload.error;
    this.details = payload;
  }
}

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:8080";

const formatApiMessage = (message: string | string[]) =>
  Array.isArray(message) ? message.join("\n") : message;

const stripUndefined = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(stripUndefined);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entryValue]) => entryValue !== undefined)
        .map(([key, entryValue]) => [key, stripUndefined(entryValue)]),
    );
  }

  return value;
};

const buildUrl = (path: string, query?: QueryParams) => {
  const url = new URL(path, `${apiBaseUrl}/`);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
};

const readResponse = async (response: Response) => {
  const contentType = response.headers.get("content-type");

  if (response.status === 204) {
    return undefined;
  }

  if (contentType?.includes("application/json")) {
    return response.json();
  }

  return response.text();
};

const normalizeApiError = (statusCode: number, rawBody: unknown) => {
  const parsed = apiErrorSchema.safeParse(rawBody);

  if (parsed.success) {
    return parsed.data;
  }

  if (typeof rawBody === "string" && rawBody.trim()) {
    return { statusCode, message: rawBody };
  }

  return {
    statusCode,
    message: "Nao foi possivel concluir a operacao.",
  };
};

export const apiFetch = async <TSchema extends z.ZodType>(
  path: string,
  options: ApiFetchOptions<TSchema>,
): Promise<z.output<TSchema>> => {
  const { body, query, schema, headers, ...init } = options;
  const accessToken = getAccessToken();
  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? undefined : { "Content-Type": "application/json" }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(stripUndefined(body)),
  });
  const rawBody = await readResponse(response);

  if (!response.ok) {
    throw new ApiError(normalizeApiError(response.status, rawBody));
  }

  return schema.parse(rawBody);
};

export const apiFormDataFetch = async <TSchema extends z.ZodType>(
  path: string,
  options: ApiFormDataFetchOptions<TSchema>,
): Promise<z.output<TSchema>> => {
  const { body, query, schema, headers, ...init } = options;
  const accessToken = getAccessToken();
  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined),
      ...headers,
    },
    body,
  });
  const rawBody = await readResponse(response);

  if (!response.ok) {
    throw new ApiError(normalizeApiError(response.status, rawBody));
  }

  return schema.parse(rawBody);
};

export const getApiErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel concluir a operacao.";
};
