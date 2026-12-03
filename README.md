The calculator is a single page in src/pages/Index.tsx. I haven't opened it in the preview yet, so I haven't confirmed that everything renders or works as described.

Layout and 3D effects

A dark calculator body with rounded corners, a soft shadow, and a title bar showing the current angle mode (DEG or RAD).
The whole calculator tilts toward the mouse pointer, and it returns to flat when the pointer leaves.
Parts of the calculator (display, keys, title) sit at different depths, so they appear to float above the body.
A slightly offset backing plate gives the calculator depth.
Behind it, eight translucent cubes orbit slowly in a ring.
Display

The top line shows the expression you are typing.
The large line shows a live preview of the result, or the final answer after you press =.
An Error message appears when the expression is invalid.
Keys (5 columns)

Trig: sin, cos, tan, and their inverses (sin⁻¹, cos⁻¹, tan⁻¹). Angles follow the DEG/RAD toggle.
Hyperbolic: sinh, cosh, tanh.
Logs and roots: ln, log (base 10), √, ∛.
Other functions: eˣ, |x|.
Powers: x², xʸ, x!.
Combinatorics: nCr, nPr.
Constants and grouping: π, e, parentheses, mod.
Digits and operators: 0–9, decimal point, +, −, ×, ÷.
Utilities: AC (clear), ⌫ (backspace), Ans (reuses the last result), DEG (toggles DEG/RAD), and = (evaluates).
How calculations work

A custom parser handles operator precedence, nested parentheses, and implicit multiplication such as 2π.
Results are rounded to 12 significant digits.
Factorials and combinations return an error for negative, non-integer, or very large inputs.
Known limits

Keyboard input is not supported; you must click the keys.
The tilt effect responds to mouse movement only, so it does nothing on touch screens.
There is no history, memory (M+/MR), statistics, or complex-number support.
What's next?

Test the calculator in the preview and confirm the 3D effects render correctly
Add keyboard input support
Add a history panel of past calculations
Add memory keys (M+, MR, MC)
Add statistics functions (mean, standard deviation, regression) 



***I already deployed the web***
***here is the link : https://3d-scientific-calculator.buildify.build ***
