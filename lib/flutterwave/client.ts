const FLUTTERWAVE_API =
  "https://api.flutterwave.com/v3";

function getSecretKey() {
  const key = process.env.FLW_SECRET_KEY;

  if (!key) {
    throw new Error("Flutterwave secret key is missing");
  }

  return key;
}

export async function flutterwaveRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${FLUTTERWAVE_API}${endpoint}`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${getSecretKey()}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || result.status !== "success") {
    throw new Error(
      result.message || "Flutterwave request failed"
    );
  }

  return result as T;
}