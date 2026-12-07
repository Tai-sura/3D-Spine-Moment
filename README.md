# 3D Spine Moment & Lever Interactive Lab (HKDSE / IGCSE)

An interactive bilingual (Traditional Chinese `zh-HK` / English) 3D Physics lab modeling human spine biomechanics (HKDSE Q32: lifting a load with bent back `Fig w`, schematic lever rod `Fig x`, and upright standing `Fig y`).

## Exam Coverage (All 6 Marks)
- **(a) Direction of Pivot Reaction $R$**: Points **up to the right** (`to the top right`), balancing horizontal pull $F\cos 10^\circ$ and net vertical shortfall $(W+L) - F\sin 10^\circ$.
- **(b)(i) Back Muscle Force $F$**: Taking moments about $P$, $500(0.30) + 100(0.50) = F(0.35)\sin 10^\circ \Rightarrow F = 3290\text{ N}$.
- **(b)(ii) Compression Along Spine $R_\parallel$**: $R_{\text{along spine}} = 3290\cos 10^\circ = 3240\text{ N}$.
- **(b)(iii) Spine Injury Explanation**: $3240\text{ N}$ is $\approx 6.5\times$ the normal upright force ($500\text{ N}$), risking spinal/disc injury.

## Local Development
Serve via any static HTTP server (`<script type="importmap">` requires HTTP):
```bash
python -m http.server 8080
```
Open `http://localhost:8080/index.html`.

## Credits & License
- **License**: [MIT](./LICENSE)
- **3D Engine**: Three.js r169 (MIT License), vendored under `vendor/three/`
