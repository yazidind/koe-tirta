export function apiSuccess<T>(data: T, message = 'Berhasil', status = 200): Response {
  return Response.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function apiError(error: string, status = 400): Response {
  return Response.json(
    {
      success: false,
      error,
    },
    { status }
  );
}
