const messages: Record<string, string> = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-email": "Enter your email address.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account already exists for this email. Try logging in.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "No internet connection. Check your connection and try again.",
  "auth/requires-recent-login": "For your security, enter your password again to continue.",
  "auth/user-disabled": "This account has been disabled."
};

export function friendlyAuthError(error: unknown) {
  const code = (error as { code?: string })?.code ?? "";
  return messages[code] ?? "Something went wrong. Please try again.";
}
