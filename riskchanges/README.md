# M.A.S.A. Multi-Hazard Risk Engineering Calculator

English-language, browser-side numeric decision-support prototype hosted under the M.A.S.A. GitHub Pages site.

## Methodological basis
The workflow follows the conceptual sequence described in Cees J. van Westen's multi-hazard risk assessment work: hazard scenarios and probabilities; elements at risk and exposure; vulnerability relationships; loss estimation; risk aggregation and risk-informed mitigation. It is an independent simplified calculator, not the official RiskChanges software.

## Included
- Manual project, asset, population and exposure inputs
- Multi-hazard scenario table with intensity, annual exceedance probability, spatial exposure and consequence weight
- Generic bounded logistic vulnerability curve
- Scenario loss and discrete loss-exceedance / AAL approximation
- Baseline vs mitigation comparison, discounted BCR and NPV
- Future sensitivity multipliers and explicitly separated interaction uplift
- CSV export; no map/GIS required

## Important limitations
The aggregate exposure fraction is not a spatial overlay. The generic logistic vulnerability function is not a validated asset-specific fragility curve. Hazard AAL summation assumes independence for the baseline; interaction uplift is a sensitivity parameter, not a joint probability model. For engineering-grade analysis, use hazard-specific event sets, spatially explicit exposure, validated vulnerability functions, uncertainty distributions, conditional dependence and independent verification.

## References
- Van Westen et al., Multi-hazard risk assessment and decision making: https://research.utwente.nl/files/486332145/vanwesten_mul.pdf
- RiskChanges documentation: https://sdss-documentation.readthedocs.io/en/latest/general_intro.html
- RiskChanges Beginner's Guide: https://sdss-documentation.readthedocs.io/en/latest/beginners-guide.html
- Van Westen et al. (2025), hazard interactions and cascading impacts: https://meetingorganizer.copernicus.org/EGU25/EGU25-16011.html
