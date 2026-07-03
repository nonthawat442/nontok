# BMI Calculator Verification Plan

- [x] Open the BMI Calculator web app. (FAILED: Browser context failed to create)
- [ ] Verify initial BMI (Weight: 65 kg, Height: 170 cm -> BMI: 22.5).
- [ ] Set Weight: 80 kg, Height: 175 cm -> Verify BMI: 26.1 (Overweight).
- [ ] Click 'บันทึกข้อมูล' (Save).
- [ ] Switch to Imperial unit system -> Verify Weight: ~176.4 lbs.
- [ ] Set Weight: 150 lbs, Height: 5 ft 7 in -> Verify BMI: ~23.5.
- [ ] Click 'บันทึกข้อมูล' (Save).
- [ ] Verify both entries in the history table.
- [ ] Verify SVG trend chart is rendered (no placeholder).
- [ ] Report findings.

## Issue Encountered
The tool `open_browser_url` failed repeatedly with the error:
`failed to create browser context: failed to resolve CDP URLs: failed to parse CDP port:`
This suggests the Antigravity Browser is unable to launch or initialize properly in the current environment.

