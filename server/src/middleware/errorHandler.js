export function errorHandler(err, _req, res, _next) {
  const raw = err.statusCode ?? err.status;
  const n = Number(raw);
  const status = Number.isFinite(n) && n >= 400 && n < 600 ? Math.trunc(n) : 500;
  const message =
    err.message ||
    (status === 500 ? "Something went wrong on the server." : "Request failed.");

  if (process.env.NODE_ENV !== "production" && err.stack) {
    console.error(err.stack);
  } else {
    console.error(message);
  }

  res.status(status).json({
    ok: false,
    error: message,
    ...(process.env.NODE_ENV !== "production" && err.code && { code: err.code }),
  });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ ok: false, error: "Not found." });
}
