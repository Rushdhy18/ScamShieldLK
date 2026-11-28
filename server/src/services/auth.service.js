import { promisify } from "node:util";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const scrypt = promisify(scryptCallback);
const SESSION_MS = 8 * 60 * 60 * 1000;
const MAX_USERS = 100;
const MAX_SESSIONS = 200;

export class AuthError extends Error {
  constructor(code) { super(code); this.code = code; }
}

export function createAuthService({ now = () => Date.now() } = {}) {
  const users = new Map();
  const sessions = new Map();

  function cleanup() {
    const time = now();
    for (const [id, session] of sessions) if (session.expiresAt <= time) sessions.delete(id);
  }

  async function hashPassword(password, salt = randomBytes(16)) {
    const hash = await scrypt(password, salt, 64);
    return { salt: salt.toString("base64"), hash: Buffer.from(hash).toString("base64") };
  }

  async function verifyPassword(password, record) {
    const candidate = Buffer.from(await scrypt(password, Buffer.from(record.salt, "base64"), 64));
    const expected = Buffer.from(record.hash, "base64");
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  }

  function publicUser(user) { return { id: user.id, name: user.name, email: user.email }; }
  function issue(userId) {
    cleanup();
    if (sessions.size >= MAX_SESSIONS) throw new AuthError("SESSION_LIMIT");
    const token = randomBytes(32).toString("base64url");
    sessions.set(token, { userId, expiresAt: now() + SESSION_MS });
    return token;
  }

  return {
    async register({ name, email, password }) {
      cleanup();
      if (users.has(email)) throw new AuthError("EMAIL_EXISTS");
      if (users.size >= MAX_USERS) throw new AuthError("ACCOUNT_LIMIT");
      const credentials = await hashPassword(password);
      const user = { id: randomBytes(16).toString("hex"), name, email, credentials };
      users.set(email, user);
      return { user: publicUser(user), token: issue(user.id) };
    },
    async login({ email, password }) {
      cleanup();
      const user = users.get(email);
      if (!user || !await verifyPassword(password, user.credentials)) throw new AuthError("AUTHENTICATION_FAILED");
      for (const [token, session] of sessions) if (session.userId === user.id) sessions.delete(token);
      return { user: publicUser(user), token: issue(user.id) };
    },
    current(token) {
      cleanup();
      const session = token && sessions.get(token);
      if (!session) return null;
      const user = [...users.values()].find(({ id }) => id === session.userId);
      return user ? publicUser(user) : null;
    },
    logout(token) { if (token) sessions.delete(token); },
    inspect(email) {
      const user = users.get(email);
      return user ? { ...publicUser(user), credentials: { ...user.credentials } } : null;
    },
    sessionMaxAge: SESSION_MS,
  };
}
