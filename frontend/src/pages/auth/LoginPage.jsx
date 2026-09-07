import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Identifiants invalides');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '480px' }}>
      <div className="text-center mb-4">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
          style={{
            width: '64px',
            height: '64px',
            backgroundColor: 'var(--bf-primary-light)',
            fontSize: '2rem'
          }}
        >
          🏪
        </div>
        <h1 className="h3 fw-bold mb-1">BoutiFlow</h1>
        <p className="text-muted">Gère ta boutique. Vends sur WhatsApp.</p>
      </div>

      <div className="bf-card">
        <h2 className="h5 fw-bold mb-3">Connexion commerçant</h2>

        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            id="login-email"
            label="Adresse Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="exemple@boutique.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <FormField
            id="login-password"
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <div className="mt-4">
            <Button
              type="submit"
              variant="primary"
              block
              isLoading={isLoading}
              loadingText="Connexion en cours..."
            >
              Se connecter
            </Button>
          </div>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <span className="text-muted small">Vous n'avez pas encore de compte ?</span>
          <br />
          <Link to="/register" className="fw-bold mt-1 d-inline-block">
            Créer ma boutique gratuitement
          </Link>
        </div>
      </div>
    </div>
  );
};
