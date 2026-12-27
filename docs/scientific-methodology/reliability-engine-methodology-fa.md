# M.A.S.A. Reliability Methods — Scientific Methodology

## Scope

This module provides (1) an HLRF implementation of the First-Order Reliability Method (FORM) in independent standard-normal space, (2) seeded crude Monte Carlo simulation, and (3) normal-shift importance sampling. It does not implement SORM.

## Limit-state convention

\[
g(\mathbf U)=R(\mathbf U)-S(\mathbf U),\qquad g\leq 0\;\text{denotes failure}
\]

The solver operates on independent standard-normal coordinates \(\mathbf U\). FORM locates a candidate design point \(\mathbf u^*\) on \(g=0\), and reports \(\beta=\operatorname{sign}(g(0))\lVert\mathbf u^*\rVert\) and \(P_f\approx\Phi(-\beta)\) only if the iteration converges.

## HLRF iteration

The implementation uses central finite differences for \(\nabla g\) and the HLRF update:

\[
\mathbf u_{k+1}=\frac{\nabla g(\mathbf u_k)^T\mathbf u_k-g(\mathbf u_k)}
{\lVert\nabla g(\mathbf u_k)\rVert^2}\nabla g(\mathbf u_k)
\]

An optional relaxation factor is available. Convergence is not guaranteed for strongly nonlinear or multiple-design-point problems; non-convergence suppresses the FORM probability estimate.

## Simulation

Crude Monte Carlo estimates \(P_f\) from the observed failure fraction. Its standard error is estimated using the Bernoulli variance and its interval uses the Wilson score interval. Zero observed failures are reported as a finite-sample limitation, not zero risk.

Importance sampling draws \(\mathbf U\sim N(\boldsymbol\mu,I)\) and applies the likelihood ratio:

\[
w(\mathbf u)=\exp\left(-\boldsymbol\mu^T\mathbf u+
\frac{1}{2}\boldsymbol\mu^T\boldsymbol\mu\right)
\]

The probability estimator is the sample mean of \(I[g(\mathbf u)\leq0]w(\mathbf u)\). The shift point is supplied explicitly, or can be taken from a converged FORM design point. Poor shift points can increase variance; the estimate must be checked with independent seeds and convergence studies.

## Verification benchmarks

- One-dimensional linear limit state \(g(U)=3-U\): exact \(\beta=3\), \(P_f=\Phi(-3)\).
- Two-dimensional linear limit state \(g(U_1,U_2)=2-U_1-U_2\): exact \(\beta=\sqrt2\).
- Seeded Monte Carlo and importance-sampling estimates are regression-tested against the analytical one-dimensional probability.

## Assumptions and limitations

- Random variables must already be mapped to independent standard-normal coordinates. This implementation does not perform Nataf, Rosenblatt, copula, or non-normal marginal transformations.
- Correlation must not be ignored; users must transform the joint distribution using a separately validated method.
- FORM is a local first-order approximation and may be inaccurate for curved failure surfaces.
- HLRF may fail to converge, oscillate, or find a non-governing design point.
- Importance sampling is only as effective as the selected shift point; the reported approximate interval is not a guarantee of coverage for all weighted-sampling regimes.
- No SORM, subset simulation, directional simulation, adaptive importance sampling, system reliability bounds, time-dependent reliability, or multi-design-point aggregation is implemented.
- This is a research calculation aid, not code-compliance certification or a substitute for independent engineering review.

## References

1. Hasofer, A. M. and Lind, N. C. (1974). Exact and Invariant Second-Moment Code Format. *Journal of the Engineering Mechanics Division*, 100(1), 111–121. https://doi.org/10.1061/JMCEA3.0001848
2. Rackwitz, R. and Fiessler, B. (1979). Structural reliability under combined load sequences. *Computers & Structures*, 9(5), 489–494.
3. JCSS Probabilistic Model Code, Annex C: Reliability Analysis Principles. https://www.jcss-lc.org/pmc/development/part-01/annex-C-Reliability-Analysis-Principles/
4. TUM Engineering Risk Analysis, First-Order Reliability Method (FORM). https://www.cee.tum.de/era/software/reliability/first-order-reliability-method/
