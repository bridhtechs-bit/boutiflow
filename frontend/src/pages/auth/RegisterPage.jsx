import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { Button } from '../../components/ui/Button.jsx';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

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
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du compte');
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
        <p className="text-muted">Commencez à gérer votre commerce facilement</p>
      </div>

      <div className="bf-card">
        <h2 className="h5 fw-bold mb-3">Créer un compte commerçant</h2>

        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-2">
            <div className="col-6">
              <FormField
                id="register-firstName"
                label="Prénom"
                name="firstName"
                placeholder="Koffi"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6">
              <FormField
                id="register-lastName"
                label="Nom"
                name="lastName"
                placeholder="Mensah"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <FormField
            id="register-phone"
            label="Téléphone d'appel"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Ex: 90 12 34 56"
            value={formData.phone}
            onChange={handleChange}
            required
            helperText="Votre numéro de contact direct"
          />

          <FormField
            id="register-email"
            label="Adresse Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="koffi@boutique.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <FormField
            id="register-password"
            label="Mot de passe (6 caractères min.)"
            name="password"
            type="password"
            autoComplete="new-password"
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
              loadingText="Création de votre espace..."
            >
              Créer ma boutique
            </Button>
          </div>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <span className="text-muted small">Vous avez déjà un compte ?</span>
          <br />
          <Link to="/login" className="fw-bold mt-1 d-inline-block">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
};
