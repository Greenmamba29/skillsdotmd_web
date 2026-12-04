import Stripe from 'stripe';

// Created on first use: constructing Stripe with an empty key throws, which used to
// fail `next build` (page-data collection imports this module) whenever
// STRIPE_SECRET_KEY was absent from the build environment.
let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
    client = new Stripe(key, { apiVersion: '2026-02-25.clover', typescript: true });
  }
  return client;
}

/** Same `stripe.x.y()` API as before, backed by the lazily created client. */
export const stripe = new Proxy({} as Stripe, {
  get: (_target, prop) => Reflect.get(getStripe(), prop),
});

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    features: [
      'Browse all skills',
      '5 skill validations/day',
      'Basic quizzes',
      'Community access',
    ],
    limits: { validationsPerDay: 5, syncSources: 2, quizzesPerDay: 10 },
  },
  pro: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID || 'price_pro',
    price: 19,
    features: [
      'Unlimited validations',
      'Unlimited sync sources',
      'Advanced quizzes & analytics',
      'Demo video generation',
      'Priority support',
      'Weavy collaboration',
    ],
    limits: { validationsPerDay: -1, syncSources: -1, quizzesPerDay: -1 },
  },
  team: {
    name: 'Team',
    priceId: process.env.STRIPE_TEAM_PRICE_ID || 'price_team',
    price: 49,
    features: [
      'Everything in Pro',
      'Team collaboration spaces',
      'Custom skill repositories',
      'API access',
      'SSO integration',
      'Dedicated support',
    ],
    limits: { validationsPerDay: -1, syncSources: -1, quizzesPerDay: -1 },
  },
} as const;

export type PlanKey = keyof typeof PLANS;
