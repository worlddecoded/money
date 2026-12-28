
const STORAGE_PREFIX = "nocfi_offline_credential:";
const ITERATIONS = 310000;

type OfflineCredential = {
  userId: string;
  email: string;
  salt: string;
  verifier: string;
  iterations: number;
  createdAt: string;
};

function storageKey(email: string) {
  return STORAGE_PREFIX + email.trim().toLowerCase();
}

function toBase64(bytes: Uint8Array<ArrayBuffer>) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

async function deriveVerifier(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<Uint8Array<ArrayBuffer>> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    key,
    256
  );

  return new Uint8Array(bits);
}

function constantTimeEqual(
  a: Uint8Array<ArrayBuffer>,
  b: Uint8Array<ArrayBuffer>
) {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a[i] ^ b[i];
  }

  return difference === 0;
}

export async function saveOfflineCredential(
  userId: string,
  email: string,
  password: string
) {
  if (!userId || !email || !password) return;

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const verifier = await deriveVerifier(password, salt, ITERATIONS);

  const credential: OfflineCredential = {
    userId,
    email: email.trim().toLowerCase(),
    salt: toBase64(salt),
    verifier: toBase64(verifier),
    iterations: ITERATIONS,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(storageKey(email), JSON.stringify(credential));
}

export async function verifyOfflineCredential(
  email: string,
  password: string
): Promise<OfflineCredential | null> {
  const raw = localStorage.getItem(storageKey(email));

  if (!raw) return null;

  try {
    const credential = JSON.parse(raw) as OfflineCredential;

    if (
      !credential.userId ||
      !credential.salt ||
      !credential.verifier ||
      !credential.iterations
    ) {
      return null;
    }

    const salt = fromBase64(credential.salt);
    const expected = fromBase64(credential.verifier);

    const actual = await deriveVerifier(
      password,
      salt,
      credential.iterations
    );

    return constantTimeEqual(actual, expected)
      ? credential
      : null;
  } catch {
    return null;
  }
}
