# Maruti Suzuki e Vitara — 128 kW IPM-PMSM & 120S1P Blade LFP Digital Twin & Powertrain Model

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Course: 23EEE361](https://img.shields.io/badge/Course-23EEE361%20Electric%20Vehicles-emerald.svg)]()
[![Team: T10](https://img.shields.io/badge/Team-T10-purple.svg)]()

A comprehensive, audited engineering portfolio and interactive **3D Web Digital Twin** for the **Maruti Suzuki e Vitara Alpha (61.1 kWh 2WD)**, covering Vehicle Dynamics (Unit 1), 120S1P Blade LiFePO₄ Battery Modeling & Charging (Unit 2), and 3-Phase Traction Inverter, SVPWM, & IPM-PMSM Drive Modeling (Unit 3) on the **MIDC Driving Cycle**.

---

## Key Highlights & Features

### 1. Interactive 3D Digital Twin (`index.html`)
- **Exact 120S1P Blade LFP Battery Pack in 3D**: 120 individual prismatic Blade cells arranged in 4 modules of 30 cells each, with copper busbars, CTP structural stiffeners, HVJB, Pyrotechnic Disconnect Switch (PDS), and liquid cooling plate.
- **High-Detail Traction Inverter in 3D**: Finned cast-aluminum enclosure, 6-pack power module (FS820R08A6P2B benchmark), DC-link capacitor bank, and 3-phase U/V/W copper busbars.
- **Synchronized MIDC Drive Cycle Playback**: Live scrubber cursor across speed & power charts, real-time state indicators (**ACCELERATING**, **REGENERATIVE BRAKING**, **CRUISING**, **STANDBY**), synchronized 3D wheel rotation, road grid movement, and regenerative brake caliper glow.
- **3D Raycaster Component Inspection**: Hover or click any 3D component (Battery, Inverter, Motor, Transaxle, ADAS, Body) for instant glassmorphism HUD telemetry.
- **Level 2+ ADAS & Safety Suite**: Interactive 360° radar/camera field-of-view visualizer, Dual Sensor Brake Support II (DSBS II), Adaptive Cruise Control (ACC), and 5-Star Bharat NCAP safety specifications.
- **Electro-Mechanical Blended Braking Calculator**: Interactive deceleration ($-0.02\text{g}$ to $-0.80\text{g}$) and speed ($5\text{ to }140\text{ km/h}$) sliders modeling 100% pure regen up to $-0.30\text{g}$.
- **Coimbatore → Bengaluru Non-Stop Trip Planner (365 km)**: Single continuous discharge from $100\%$ SoC arriving with **$35.7\%$ SoC remaining** ($21.3\text{ kWh}$ reserve) with **0 charging stops**.
- **19 Interactive Chart.js Telemetry Graphs** & **KaTeX Mathematical Typesetting**.

### 2. Technical Presentation (`presentation.pdf` & `presentation.tex`)
- 46-slide LaTeX Beamer presentation deck (Madrid theme, 16:9) covering Units 1, 2, and 3 with verified equations, sample calculations, and charts.
- `evitara_beamer_overleaf.zip` included for 1-click import into Overleaf.

### 3. Audited Excel Workbooks (Units 1, 2, & 3)
- `23EEE361_Unit1_Team_Workbook (1).xlsx`: Vehicle dynamics, road load forces ($F_{\text{roll}} = 148.3\text{ N}$, $F_{\text{aero}} = 0.3965 v^2$), MIDC cycle simulation, and sizing.
- `23EEE361_Unit2_Team_10_eVitara_EEE23145_EEE23026.xlsx`: 120S1P Blade LFP cell configuration, HPPC 10-second discharge pulse, 1-RC Thévenin model ($R_0 = 0.55\text{ m}\Omega$, $R_1 = 0.45\text{ m}\Omega$, $\tau = 29\text{ s}$), thermal dissipation, and DC fast charging.
- `23EEE361_Unit3_Team_Workbook_Updated.xlsx`: Audited Unit 3 workbook with Infineon FS820R08A6P2B (750 V / 820 A EDT2 IGBT, $V_{\text{ref}} = 400\text{ V}$, $I_{\text{ref}} = 450\text{ A}$), $T_j = 150^\circ\text{C}$ loss model, SVPWM ($+15.47\%$ linear gain, $m_{\max} = 1.1547$), $d\text{-}q$ IPM-PMSM model, and MIDC envelope check.

---

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/VishnuKM15/Maruti-Suzuki-eVitara-128kW--IPM-PMSM-120S1P-LFP-MIDC-Powertrain-Model.git
   ```
2. Open `index.html` directly in any modern browser, or serve locally:
   ```bash
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080/index.html`.

---

## Authors (Team 10 — 23EEE361 Electric Vehicles)
- **Vishnu K Mahesh** (`CB.EN.U4EEE23145`)
- **Ritu Nandana M Nair** (`CB.EN.U4EEE23026`)

## License
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
