---
title: "Separating Tire Degradation from Fuel Burn and Track Evolution in Formula 1 Racing"
summary: "Explore how tire wear, track temperature and time lost in the pits change the choice between one stop and two."
date: "2026-12-23"
type: "project"
name: "F1 tire degradation"
area: "Statistical Modeling"
topics: ["Motorsport", "Race strategy"]
features: ["Research paper"]
methods: ["Hierarchical Bayesian modeling", "Cross-validation"]
demo: "pitwall"
url: "https://github.com/adambloebaum/f1-tire-degradation"
resources: [{ label: "Read the paper", url: "/pdfs/f1-tire-degradation.pdf" }]
short: "Separating F1 tire degradation from fuel burn and track evolution"
venue: "GitHub"
sample: ["82 dry Grands Prix, 2023 to 2026", "51,247 clean-air laps"]
tools: "Python, PyMC, nutpie, LightGBM, statsmodels"
image: "/images/works/f1-tire-degradation.png"
figureCaption: "Circuit effects on degradation from the nested model, against an unpooled fit and against Pirelli's circuit severity ratings."
---

A Formula 1 lap time mixes tire wear, fuel burn, track evolution and driver pace into one number. Pit stops reset tire age while the race lap keeps counting, and that is enough to separate tire wear from the rest across 38,334 clean-air laps from 62 dry races in 2023 to 2025. Fuel burn and track evolution cannot be told apart from lap times alone, so the model estimates their sum.

A hierarchical Bayesian model with circuit and race-weekend layers and heavy-tailed errors puts degradation at 0.089, 0.061 and 0.049 seconds per lap for the soft, medium and hard tires. Race data show no late-stint cliff, because teams pit before tires fail. Differences between circuits follow Pirelli's asphalt abrasion rating more closely than its tyre stress rating.

The model is not the best forecaster. When every method is limited to what was known at each driver's stop, a LightGBM benchmark predicts final-stint pace with lower error in both cross-validations and on the 2026 season (1.037 against 1.084 seconds per lap, a difference that is inconclusive over 20 races). The Bayesian model leads only at the new Madrid circuit. Its posterior draws feed the pit-strategy simulator above, which put the field's actual stop count inside its 90% band in 85.4% of 41 races.
