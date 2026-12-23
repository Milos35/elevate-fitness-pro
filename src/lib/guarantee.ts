/**
 * Coach Milos's results guarantee for 1:1 coaching (Coached Strong 90 and Private Transformation).
 * Milos, 21 Dec 2026: if a client follows everything the plan asks and does not get results,
 * he keeps training them for free until they do. He takes 8 new coaching clients a month.
 */
export const GUARANTEE = {
  newClientsPerMonth: 8,
  title: "Results, or I keep coaching you for free",
  body: "Do your workouts and your weekly check-ins for 90 days. If you don't reach the goal we set together on day one, I keep coaching you for free until you do.",
  conditions: [
    "We set one clear goal together on day one",
    "You do your planned workouts and weekly check-ins",
    "No result? You keep coaching at no cost until you get there",
  ],
} as const;
