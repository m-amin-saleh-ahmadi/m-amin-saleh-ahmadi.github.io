# SORM, Fragility MLE, and Loss–Recovery Methodology

## SORM
The engine adds the Breitung asymptotic correction in independent standard-normal space. At the converged FORM design point it estimates the Hessian by central finite differences, projects it onto an orthonormal tangent basis, and obtains principal curvatures as eigenvalues of the negative tangent-projected Hessian divided by gradient norm. With failure convention g(U) <= 0 and safe origin:
\[
P_{f,SORM}\approx\Phi(-\beta)\prod_{i=1}^{n-1}(1+\beta\kappa_i)^{-1/2}.
\]
Invalid curvature factors are not clipped; SORM is withheld. One design point only; no multiple-region aggregation.

## Fragility MLE from nonlinear response-history / IDA data
Grouped observations (IM, failures, total) are fitted to:
\[
p_j=\Phi((\ln IM_j-\mu)/\beta),\quad\theta=e^\mu.
\]
The grouped-binomial log likelihood is maximized numerically over log median and log dispersion. Standard errors and approximate 95% intervals use the inverse observed-information matrix. All-failure or no-failure datasets are rejected. Record dependence, random effects, censoring, model-form uncertainty, and bootstrap/profile likelihood are not implemented.

## Loss and recovery
For each disjoint occurrence-rate bin, exact damage-state probabilities are multiplied by user-supplied state consequences. Expected annual loss:
\[
EAL=\sum_k\lambda_k\sum_sP(DS=s\mid IM_k)C_s.
\]
Single-state functionality recovery is F(t)=1-L exp(-t/tau), with integrated equivalent downtime L tau. Annualized downtime is an event-rate expectation, not calendar closure probability.

## Assumptions and limits
- Hazard inputs must be disjoint incremental annual rates, not cumulative exceedance rates.
- Fragility, replacement cost, repair fractions, downtime and recovery parameters need traceable calibration.
- No multi-hazard dependence, event sequences, aftershock deterioration, overlapping restoration, resource constraints, indirect loss, casualty or system aggregation is inferred.
- FORM/SORM require independent standard-normal coordinates; Nataf/Rosenblatt transformation is not included.
- Demonstration values are illustrative, not calibrated case studies, code checks or design certification.

## References
1. FEMA P-58-1, Second Edition, Chapter 6. https://www.fema.gov/sites/default/files/documents/fema_p-58-1-se_volume1_methodology.pdf#page=141
2. FEMA P-58-1, Section 6.2.4. https://www.fema.gov/sites/default/files/documents/fema_p-58-1-se_volume1_methodology.pdf#page=144
3. Hariri Ardebili and Sattar (2026), NIST TN 2281. https://doi.org/10.6028/NIST.TN.2281
4. Breitung (1984), Asymptotic approximations for multinormal integrals, Journal of Engineering Mechanics, 110(3), 357–366.
5. OpenTURNS, SORM approximation. https://openturns.github.io/openturns/1.20/theory/reliability_sensitivity/sorm_approximation.html
