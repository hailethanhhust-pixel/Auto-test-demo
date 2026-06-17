export interface ApiResponse {
  status: number;
  headers: Headers;
  rawBody: string;
  jsonBody: unknown;
}

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  private buildUrl(path: string): string {
    const normalizedBase = this.baseUrl.replace(/\/$/, "");
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${normalizedBase}${normalizedPath}`;
  }

  async get(path: string): Promise<ApiResponse> {
    const response = await fetch(this.buildUrl(path), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    return this.toApiResponse(response);
  }

  async post(path: string, body: unknown): Promise<ApiResponse> {
    const response = await fetch(this.buildUrl(path), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    return this.toApiResponse(response);
  }

  private async toApiResponse(response: Response): Promise<ApiResponse> {
    const rawBody = await response.text();
    let jsonBody: unknown = rawBody;

    try {
      jsonBody = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      // Keep raw text when response is not JSON.
    }

    return {
      status: response.status,
      headers: response.headers,
      rawBody,
      jsonBody,
    };
  }
}
