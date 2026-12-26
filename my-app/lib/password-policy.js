export const PASSWORD_MIN_LENGTH = 12;

const COMMON_PASSWORDS = new Set([
  "password",
  "password123",
  "qwerty",
  "qwerty123",
  "letmein",
  "welcome",
  "admin",
  "123456",
  "123456789",
  "iloveyou",
  "1234567890",
]);

export function getPasswordRequirements(password = "", email = "") {
  const normalizedPassword = password.toLowerCase();
  const localPart = email.toLowerCase().split("@")[0]?.toLowerCase() || "";

  return [
    {
      id: "length",
      met: password.length >= PASSWORD_MIN_LENGTH,
      label: "12 characters",
    },
    {
      id: "uppercase",
      met: /[A-Z]/.test(password),
      label: "One uppercase letter",
    },
    {
      id: "lowercase",
      met: /[a-z]/.test(password),
      label: "One lowercase letter",
    },
    {
      id: "number",
      met: /\d/.test(password),
      label: "One number",
    },
    {
      id: "symbol",
      met: /[^A-Za-z0-9\s]/.test(password),
      label: "One symbol",
    },
    {
      id: "common",
      met: Boolean(password) &&
        !COMMON_PASSWORDS.has(normalizedPassword) &&
        !/\s/.test(password),
      label: "No spaces or common password",
    },
    {
      id: "personal",
      met: Boolean(password) &&
        (!localPart || normalizedPassword.indexOf(localPart) === -1),
      label: "Not based on your email",
    },
  ];
}

export function isStrongPassword(password, email = "") {
  return getPasswordRequirements(password, email).every((requirement) => requirement.met);
}
