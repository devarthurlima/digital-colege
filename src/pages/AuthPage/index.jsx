import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./AuthPage.css";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [firstname, setFirstname] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (isRegister && password !== confirmPassword) {
      setErrorMessage("As senhas não conferem.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = isRegister
        ? await register({
            firstname: firstname.trim(),
            surname: surname.trim(),
            email: email.trim(),
            password,
            confirmPassword,
          })
        : await login({
            email: email.trim(),
            password,
          });

      setStatusMessage(
        result.isFallback
          ? `Olá, ${result.user.name}! Sessão iniciada em modo offline (API indisponível).`
          : isRegister
            ? `Conta criada com sucesso! Bem-vindo(a), ${result.user.name}.`
            : `Login realizado com sucesso! Bem-vindo(a), ${result.user.name}.`,
      );

      setTimeout(() => navigate("/"), 900);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir a autenticação.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{isRegister ? "Crie sua conta" : "Acesse sua conta"}</h1>
        <p className="auth-subtitle">
          {isRegister ? (
            <>
              Já possui uma conta? <Link to="/login">Entrar</Link>
            </>
          ) : (
            <>
              Novo cliente? Então registre-se <Link to="/cadastro">aqui</Link>.
            </>
          )}
        </p>

        {errorMessage && (
          <div className="auth-error-banner" role="alert">
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div className="auth-success-banner" role="status">
            {statusMessage}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-name-row">
              <label className="auth-field">
                <span>Nome *</span>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={firstname}
                  onChange={(e) => setFirstname(e.target.value)}
                  required
                />
              </label>

              <label className="auth-field">
                <span>Sobrenome *</span>
                <input
                  type="text"
                  placeholder="Seu sobrenome"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  required
                />
              </label>
            </div>
          )}

          <label className="auth-field">
            <span>E-mail *</span>
            <input
              type="email"
              placeholder="Insira seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <span>Senha *</span>
            <input
              type="password"
              placeholder="Insira sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </label>

          {isRegister && (
            <label className="auth-field">
              <span>Confirmar senha *</span>
              <input
                type="password"
                placeholder="Repita sua senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isRegister
                ? "Criando conta..."
                : "Entrando..."
              : isRegister
                ? "Criar Conta"
                : "Acessar Conta"}
          </button>
        </form>
      </div>
    </section>
  );
}
