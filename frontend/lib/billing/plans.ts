

export const PLANS = [
  {
    id: "Free",
    name: "Free",
    price: 0,
    maxUsers: 3,
    maxJobs: 5,
    description: "Try it on your own project.",
    features: [
      "Up to 3 members",
      "5 analyses",
      "SWOT and Blue Ocean reports",
      "Ask the AI about your reports",

    ]
  },
  {
    id: "Premium",
    name: "Premium",
    price: 29,
    maxUsers: 5,
    maxJobs: 10,
    description: "For a small team that ships often.",
    features: [
      "Up to 5 members",
      "10 analyses",
      "Roles: Admin, Analyst, Viewer",
      "CSV and Excel export",

    ]
  },
  {
    id: "Extra",
    name: "Extra",
    price: 59,
    maxUsers: 20,
    maxJobs: 20,
    description: "For a bigger team that tracks many markets.",
    features: [
      "Up to 20 members",
      "20 analyses",
      "Roles: Admin, Analyst, Viewer",
      "CSV and Excel export",
      "API key for your own tools",

    ]
  },
]