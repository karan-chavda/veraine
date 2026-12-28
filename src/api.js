export const money = (value) => "₹" + value.toLocaleString("en-IN");
export const photo = (p) => "/images/" + p.id + ".webp";
export async function request(path, method = "GET", body, headers = {}) {
  let res;
  try {
    res = await fetch("/api/" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Veraine": "studio",
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw Error("Connection interrupted. Please retry.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data)
    throw Error(data?.error || "This service is unavailable. Please retry.");
  return data;
}
