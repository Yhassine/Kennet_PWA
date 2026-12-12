import { useEffect, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock, X } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { checkPasswordStrength, validatePasswordConfirmation, validateTelefoneMZ } from "../utils/validation";

interface ChangePasswordModalProps {
  isOpen: boolean;
  phoneCell: string;
  onClose: () => void;
}

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function validateNewPasswordRule(newPassword: string, currentPassword: string): string | null {
  if (!newPassword) return "A nova senha é obrigatória.";
  if (newPassword.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
  if (!checkPasswordStrength(newPassword).isValid) {
    return "A senha deve conter letras e números.";
  }
  if (currentPassword && newPassword === currentPassword) {
    return "A nova palavra-passe deve ser diferente da palavra-passe atual.";
  }
  return null;
}

function mapChangePasswordError(error: { message?: string; code?: string }, phase: "verify" | "update"): string {
  const msg = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (msg.includes("fetch") || msg.includes("network")) {
    return "Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.";
  }
  if (phase === "verify") {
    if (
      code === "invalid_credentials" ||
      msg.includes("invalid login credentials") ||
      msg.includes("invalid password")
    ) {
      return "A palavra-passe atual está incorreta.";
    }
    if (msg.includes("rate limit") || msg.includes("too many requests")) {
      return "Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.";
    }
  }
  if (code === "same_password" || msg.includes("different from the old password")) {
    return "A nova palavra-passe deve ser diferente da palavra-passe atual.";
  }
  if (msg.includes("session missing") || msg.includes("expired") || msg.includes("invalid jwt")) {
    return "A sua sessão expirou. Inicie sessão novamente para alterar a palavra-passe.";
  }
  return error.message || "Não foi possível alterar a palavra-passe. Tente novamente.";
}

export default function ChangePasswordModal({ isOpen, phoneCell, onClose }: ChangePasswordModalProps) {
  const [form, setForm] = useState<ChangePasswordForm>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<Partial<Record<keyof ChangePasswordForm, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof ChangePasswordForm, string | null>>>({});
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetState = () => {
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setTouched({});
    setErrors({});
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setServerError(null);
    setSuccessMessage(null);
    setIsSubmitting(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        resetState();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const strength = checkPasswordStrength(form.newPassword);

  const validateField = (
    name: keyof ChangePasswordForm,
    value: string,
    current: ChangePasswordForm = form,
  ): string | null => {
    switch (name) {
      case "currentPassword":
        return value ? null : "A palavra-passe atual é obrigatória.";
      case "newPassword":
        return validateNewPasswordRule(value, current.currentPassword);
      case "confirmPassword":
        return validatePasswordConfirmation(current.newPassword, value);
      default:
        return null;
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const field = e.target.name as keyof ChangePasswordForm;
    const nextForm = { ...form, [field]: e.target.value };
    setForm(nextForm);
    if (serverError) setServerError(null);

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, e.target.value, nextForm),
      }));
    }
    if (field === "currentPassword" && touched.newPassword) {
      setErrors((prev) => ({
        ...prev,
        newPassword: validateNewPasswordRule(nextForm.newPassword, e.target.value),
      }));
    }
    if (field === "newPassword" && touched.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validatePasswordConfirmation(e.target.value, nextForm.confirmPassword),
      }));
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    const field = e.target.name as keyof ChangePasswordForm;
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, e.target.value, form),
    }));
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetState();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Record<keyof ChangePasswordForm, string | null> = {
      currentPassword: validateField("currentPassword", form.currentPassword),
      newPassword: validateField("newPassword", form.newPassword),
      confirmPassword: validateField("confirmPassword", form.confirmPassword),
    };
    setErrors(nextErrors);
    setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });

    if (Object.values(nextErrors).some((err) => err !== null)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const parsed = validateTelefoneMZ(phoneCell);
      let phoneForLogin = parsed.isValid ? parsed.formatted : null;
      if (!phoneForLogin) {
        const { data: userData } = await supabase.auth.getUser();
        phoneForLogin = userData.user?.phone ?? null;
      }

      if (!phoneForLogin) {
        setServerError("Não foi possível validar o número de telemóvel da sessão atual.");
        return;
      }

      const { error: verifyError } = await supabase.auth.signInWithPassword({
        phone: phoneForLogin,
        password: form.currentPassword,
      });
      if (verifyError) {
        setServerError(mapChangePasswordError(verifyError, "verify"));
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: form.newPassword,
      });
      if (updateError) {
        setServerError(mapChangePasswordError(updateError, "update"));
        return;
      }

      setSuccessMessage("Palavra-passe atualizada com sucesso.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTouched({});
      setErrors({});
    } catch {
      setServerError("Ocorreu um erro inesperado ao alterar a palavra-passe.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-change-password-title"
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-orange-50 text-[#D95A1A]">
              <KeyRound className="size-4" />
            </span>
            <div>
              <h2 id="guest-change-password-title" className="text-base font-bold text-slate-900">
                Alterar palavra-passe
              </h2>
              <p className="text-xs text-slate-500">Segurança da sua conta de hóspede</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5">
          {successMessage ? (
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
              <p role="status" className="text-sm font-medium text-emerald-900">
                {successMessage}
              </p>
              <button
                type="button"
                id="btn-guest-change-password-done"
                onClick={handleClose}
                className="w-full rounded-xl bg-[#D95A1A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#B8430E]"
              >
                Concluir
              </button>
            </div>
          ) : (
            <form id="guest-change-password-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                  <span>{serverError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="guest-change-current-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Palavra-passe atual
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="guest-change-current-password"
                    name="currentPassword"
                    type={showCurrent ? "text" : "password"}
                    value={form.currentPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="current-password"
                    placeholder="Introduza a palavra-passe atual"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-900 outline-none focus:border-[#D95A1A] focus:ring-2 focus:ring-orange-100"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowCurrent((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label={showCurrent ? "Ocultar palavra-passe atual" : "Ver palavra-passe atual"}
                  >
                    {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.currentPassword && touched.currentPassword && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {errors.currentPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guest-change-new-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Nova palavra-passe
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="guest-change-new-password"
                    name="newPassword"
                    type={showNew ? "text" : "password"}
                    value={form.newPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres (letras e números)"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-900 outline-none focus:border-[#D95A1A] focus:ring-2 focus:ring-orange-100"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowNew((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label={showNew ? "Ocultar nova palavra-passe" : "Ver nova palavra-passe"}
                  >
                    {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>

                {form.newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Segurança da senha:</span>
                      <span
                        className={`font-semibold ${
                          strength.score >= 3
                            ? "text-emerald-600"
                            : strength.score === 2
                              ? "text-amber-600"
                              : "text-red-600"
                        }`}
                      >
                        {strength.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full transition-all duration-300 ${strength.barClass}`}
                        style={{ width: `${strength.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {errors.newPassword && touched.newPassword && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guest-change-confirm-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Confirmar nova palavra-passe
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="guest-change-confirm-password"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="new-password"
                    placeholder="Repita a nova palavra-passe"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-10 text-sm text-slate-900 outline-none focus:border-[#D95A1A] focus:ring-2 focus:ring-orange-100"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label={showConfirm ? "Ocultar confirmação" : "Ver confirmação"}
                  >
                    {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.confirmPassword && touched.confirmPassword && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="btn-guest-change-password-submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95A1A] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#B8430E] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>A atualizar...</span>
                    </>
                  ) : (
                    <span>Atualizar palavra-passe</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
