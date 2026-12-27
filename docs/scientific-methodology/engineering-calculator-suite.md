# M.A.S.A. Engineering Calculator Suite — Methodology and limits
Version 1.1.0 · SI-first · deterministic formula engines

## Implemented calculation families
1. Rectangle section properties: A=bh, Ix=bh³/12, Iy=hb³/12, elastic section moduli.
2. Simply supported beam with full-span UDL: R=wL/2 (each support, kN), Mmax=wL²/8, δmax=5wL⁴/(384EI). E input GPa; I input cm⁴; output kN, kN·m, mm.
3. Simply supported beam with central point load: R=P/2, Mmax=PL/4, δmax=PL³/(48EI). Linear-elastic prismatic beam; central point load only.
4. Symmetric built-up I-section: area and centroidal Ix/Iy from component rectangles and the parallel-axis theorem; excludes fillets, taper, residual stresses and local buckling.
5. Euler elastic buckling: Pcr=π²EI/(KL)². Ideal prismatic, straight, elastic column with ideal end restraint; not a design resistance.
6. Rational method: Q=0.00277778 C i A for i in mm/h, A in ha, Q in m³/s. Small catchments and consistent design duration/return period required.
7. Manning rectangular channel: Q=(1/n) A R^(2/3) S^(1/2), uniform steady flow assumption.
8. Coating coverage: theoretical coverage=1000×VSfraction/DFT(µm); practical coverage applies transfer efficiency. Does not account for roughness, stripe coats, losses, porosity or geometry complexity.
9. Magnus dew point approximation: Tdp=bγ/(a−γ), γ=ln(RH/100)+aT/(b+T), a=17.625, b=243.04°C. Verify instrument accuracy and applicable atmospheric range.
10. Vertical cylindrical tank area: shell πDH plus optional flat circular top/bottom. Excludes roof curvature, annular plates, nozzles, appurtenances, laps and deductions.
11. Single-degree-of-freedom undamped natural frequency: f=(1/2π)√(k/m). Not a modal analysis of a real distributed structure.
12. Fourier one-dimensional steady conduction: Qdot=kAΔT/L; constant properties and no contact/convection resistance.
13. Stationary Poisson annual exceedance: AEP=1−exp(−ν), return period 1/ν. Stationarity and Poisson assumptions required.
14. Single cash-flow present value: PV=FV/(1+r)^n; nominal/real consistency and timing conventions remain user responsibility.
15. Axial member response: σ=P/A, ε=σ/E, ΔL=εL; concentric axial force, prismatic member and linear-elastic material only.
16. Elastic bending stress: σmax=M/Z; elastic section modulus and linear-elastic homogeneous section assumptions; no lateral-torsional/local buckling or code resistance checks.
17. Coating volume requirement: Vtheoretical=A×DFT/(1000×VSfraction), Vpractical=Vtheoretical/transfer efficiency; excludes unmodelled losses and geometry-specific allowances.
18. I-section paintable perimeter: sharp-corner symmetric I-section perimeter P=4bf+4tf+2hw−2tw and area P×L; excludes welds, clips, attachments and local details.
19. Plate coating area: total area of six rectangular faces; the edge area is separately reported.
20. Rectangular hollow section: outer and inner perimeter × length; cut-end annular area is separate. Uniform thickness and square-corner geometry only.
21. Pipe coating geometry: external area πDoL and internal area πDiL for a straight cylindrical pipe; annular end area is reported separately. Fittings, flanges, valves, supports and surface-profile allowances are excluded.
22. Rectangular prism: six-face external area 2(ab+bc+ac) and volume abc; openings, contact faces and internal surfaces are not deducted.
23. Sphere: surface area 4πr² and volume 4πr³/3; coating exclusions and nozzle deductions are not included.
24. Manning trapezoidal channel: A=y(b+zy), P=b+2y√(1+z²), R=A/P, Q=AR^(2/3)S^(1/2)/n; steady uniform flow.
25. Darcy discharge: Q=kiA; linear Darcy regime and representative homogeneous isotropic hydraulic conductivity.
26. Orifice discharge: Q=Cd A√(2gH); free-discharge idealization with user-supplied coefficient; submergence and approach-velocity corrections are not modelled.

## Quality and verification
- All public functions validate finite inputs and physical ranges. The engine exposes 20 deterministic functions; 24 are currently surfaced as interactive calculator cards.
- Automated Node.js regression tests include numerical benchmarks and invalid-input tests.
- CI tests verify implementation and selected numerical identities only. They are not empirical validation, code certification, peer review or approval for construction.
- Each project must record units, source, timestamp, parameter provenance, model version, assumptions, uncertainty, applicable code edition and independent review.
- Never mix limit-state resistance factors, load combinations or acceptance criteria from different design codes.

## Specialist scope routing
- QC remains coatings, abrasive blasting, corrosion and inspection.
- CEE remains Iranian civil engineering professional examination preparation.
- Risk/R&D/MHRP handle hazard, geospatial, probabilistic and resilience models.
- Structural/geotechnical tools require separate discipline-specific validation and code-specific extensions.
