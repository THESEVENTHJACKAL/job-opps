export async function readApiError(response: Response) {
  try {
    const problem = (await response.json()) as {
      title?: string;
      detail?: string;
      errors?: { field: string; message: string }[];
    };
    if (problem.errors?.length) {
      return problem.errors.map((error) => `${error.field}: ${error.message}`).join(" · ");
    }
    return problem.detail ?? problem.title ?? `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}
