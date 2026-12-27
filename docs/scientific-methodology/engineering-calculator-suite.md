# M.A.S.A. Engineering Calculator Suite — Methodology and limits
Version 1.0.0 · SI-first · deterministic formula engines

## Implemented calculation families
1. Rectangle section properties: A=bh, Ix=bh³/12, Iy=hb³/12, elastic section moduli.
2. Simply supported beam with full-span UDL: R=wL/2, Mmax=wL²/8, δmax=5wL⁴/(384EI). E input GPa; I input cm⁴; output kN, kN·m, mm.
3. Euler elastic buckling: Pcr=π²EI/(KL)². Ideal prismatic, straight, elastic column with ideal end restraint; not a design resistance.
4. Rational method: Q=0.00277778 C i A for i in mm/h, A in ha, Q in m³/s. Small catchments and consistent design duration/return period required.
5. Manning rectangular channel: Q=(1/n) A R^(2/3) S^(1/2), uniform steady flow assumption.
6. Coating coverage: theoretical coverage=10×VSfraction/DFT(µm); practical coverage applies transfer efficiency. Does not account for roughness, stripe coats, losses, porosity or geometry complexity.
7. Magnus dew point approximation: Tdp=bγ/(a−γ), γ=ln(RH/100)+aT/(b+T), a=17.625, b=243.04°C. Verify instrument accuracy and applicable atmospheric range.
8. Vertical cylindrical tank area: shell πDH plus optional flat circular top/bottom. Excludes roof curvature, annular plates, nozzles, appurtenances, laps and deductions.
9. Single-degree-of-freedom undamped natural frequency: f=(1/2π)√(k/m). Not a modal analysis of a real distributed structure.
10. Fourier one-dimensional steady conduction: Qdot=kAΔT/L; constant properties and no contact/convection resistance.
11. Stationary Poisson annual exceedance: AEP=1−exp(−ν), return period 1/ν. Stationarity and Poisson assumptions required.
12. Single cash-flow present value: PV=FV/(1+r)^n; nominal/real consistency and timing conventions remain user responsibility.

## Quality and verification
- All public functions validate finite inputs and physical ranges.
- Automated Node.js regression tests include numerical benchmarks and invalid-input tests.
- CI tests verify implementation and selected numerical identities only. They are not empirical validation, code certification, peer review or approval for construction.
- Each project must record units, source, timestamp, parameter provenance, model version, assumptions, uncertainty, applicable code edition and independent review.
- Never mix limit-state resistance factors, load combinations or acceptance criteria from different design codes.

## Specialist scope routing
- QC remains coatings, abrasive blasting, corrosion and inspection.
- CEE remains Iranian civil engineering professional examination preparation.
- Risk/R&D/MHRP handle hazard, geospatial, probabilistic and resilience models.
- Structural/geotechnical tools require separate discipline-specific validation and code-specific extensions.
