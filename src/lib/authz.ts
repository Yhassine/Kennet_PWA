export type GuestProfileRole = "hospede" | "proprietario" | "admin";

export function isGuestRole(role: unknown): role is "hospede" {
  return role === "hospede";
}

export function getRejectedGuestRoleMessage(): string {
  return "Esta aplicação é exclusiva para hóspedes. Use o Portal de Parceiros para aceder à sua conta.";
}
