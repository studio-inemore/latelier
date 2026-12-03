"use client";

import { useEffect, useState } from "react";
import { loadStripe, StripeElementsOptions, PaymentIntent } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { CreditCard, AppleLogo, GoogleLogo } from "@phosphor-icons/react";

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

interface StripePaymentFormProps {
  montant: number;
  soinId: string;
  onPaymentSuccess: (paymentIntentId: string) => void;
  onPaymentError: (error: string) => void;
  processing: boolean;
  setProcessing: (processing: boolean) => void;
}

interface CheckoutFormProps {
  montant: number;
  clientSecret: string;
  onPaymentSuccess: (paymentIntentId: string) => void;
  onPaymentError: (error: string) => void;
  processing: boolean;
  setProcessing: (processing: boolean) => void;
}

function CheckoutForm({ montant, clientSecret, onPaymentSuccess, onPaymentError, processing, setProcessing }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      onPaymentError("Élément de carte non trouvé");
      setProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      },
    });

    if (error) {
      onPaymentError(error.message || "Erreur lors du paiement");
      setProcessing(false);
    } else if (paymentIntent) {
      onPaymentSuccess(paymentIntent.id);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-3 text-creme/60">
        <span className="text-sm">Moyens de paiement acceptés :</span>
        <div className="flex items-center gap-2">
          <CreditCard size={20} />
          <AppleLogo size={20} />
          <GoogleLogo size={20} />
        </div>
      </div>
      <div>
        <label className="block font-display text-[1.1rem] italic text-sable/90 font-medium mb-3">
          Informations de paiement
        </label>
        <div className="border border-creme/30 rounded-xl p-4 bg-creme/5">
          <CardElement
            options={{
              style: {
                base: {
                  color: "#E8E0D5",
                  fontFamily: '"Geist", system-ui, sans-serif',
                  fontSize: "16px",
                  "::placeholder": {
                    color: "#E8E0D599",
                  },
                },
                invalid: {
                  color: "#C4A574",
                },
              },
            }}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full rounded-full bg-creme px-8 py-4 text-[0.95rem] font-medium text-cacao transition hover:bg-sable active:scale-[0.98] disabled:opacity-50 disabled:hover:bg-creme"
      >
        {processing ? "Traitement en cours..." : `Payer ${montant.toLocaleString("fr-FR")} €`}
      </button>
    </form>
  );
}

export default function StripePaymentForm({ montant, soinId, onPaymentSuccess, onPaymentError, processing, setProcessing }: StripePaymentFormProps) {
  const [clientSecret, setClientSecret] = useState<string>("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Créer le PaymentIntent
    fetch("/api/reservation/payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ soinId, montantCentimes: Math.round(montant * 100) }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError("Impossible de créer le paiement");
        } else {
          setClientSecret(data.clientSecret);
        }
      })
      .catch(() => setError("Erreur lors de la création du paiement"));
  }, [soinId, montant]);

  if (error) {
    return <p className="text-sable">{error}</p>;
  }

  if (!clientSecret) {
    return <p className="text-creme/65">Chargement du formulaire de paiement...</p>;
  }

  if (!stripePromise) {
    return <p className="text-sable">Le paiement en ligne est momentanément indisponible. Contactez-moi pour finaliser votre réservation.</p>;
  }

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: "night",
    },
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm
        montant={montant}
        clientSecret={clientSecret}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentError={onPaymentError}
        processing={processing}
        setProcessing={setProcessing}
      />
    </Elements>
  );
}
