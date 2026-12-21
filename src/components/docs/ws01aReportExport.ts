import { WASTE_SORTER_VERIFIED_FACTS } from '../../config/stlModels';
import { CAD_COMPONENT_LIBRARY } from '../library/componentLibraryData';

export interface DocumentationMetricEntry {
  tris?: number;
  dims?: { x: number; y: number; z: number };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function csvEscape(val: string | number): string {
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadDimensionsCsv(metricsMap: Record<string, DocumentationMetricEntry>) {
  const headers = [
    'Component Name',
    'Category',
    'Subsystem',
    'Instances',
    'BBox X (mm)',
    'BBox Y (mm)',
    'BBox Z (mm)',
    'Verified Dims Text',
    'Triangles',
    'Status',
    'Verified Notes',
    'Missing / Unverified Details',
  ];

  const rows = CAD_COMPONENT_LIBRARY.map((entry) => {
    const m = metricsMap[entry.file];
    return [
      entry.name,
      entry.category,
      entry.subsystemLabel,
      entry.instanceCount,
      m?.dims ? m.dims.x.toFixed(2) : 'N/A',
      m?.dims ? m.dims.y.toFixed(2) : 'N/A',
      m?.dims ? m.dims.z.toFixed(2) : 'N/A',
      entry.verifiedDims,
      m?.tris ?? 'N/A',
      entry.status,
      entry.notes,
      entry.unknownNotes,
    ]
      .map(csvEscape)
      .join(',');
  });

  const csv = [
    '# Hexagonal Waste Separator System — Drawing WS-01A — Autowaste Solutions Inc. — October 2024',
    '# Note: Mesh bounding-box dimensions in mm (Z-up). Not manufacturing tolerances.',
    headers.join(','),
    ...rows,
  ].join('\n');

  triggerBlobDownload(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    'WS-01A_Dimensions.csv',
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadDocumentationHtmlReport(
  metricsMap: Record<string, DocumentationMetricEntry>,
  viewDataUrls: Partial<Record<'front' | 'side' | 'top' | 'exploded', string>>,
) {
  const tableRows = CAD_COMPONENT_LIBRARY.map((entry) => {
    const m = metricsMap[entry.file];
    const dims = m?.dims
      ? `${m.dims.x.toFixed(2)} × ${m.dims.y.toFixed(2)} × ${m.dims.z.toFixed(2)} mm`
      : entry.verifiedDims;
    const tris = m?.tris ? m.tris.toLocaleString() : '—';
    return `
      <tr>
        <td>${escapeHtml(entry.name)}</td>
        <td>${escapeHtml(entry.subsystemLabel)}</td>
        <td class="num">×${entry.instanceCount}</td>
        <td class="mono">${escapeHtml(dims)}</td>
        <td class="num">${tris}</td>
        <td>${escapeHtml(entry.status)}</td>
      </tr>`;
  }).join('');

  const imgBlock = (label: string, url?: string) =>
    url
      ? `<figure><img src="${url}" alt="${escapeHtml(label)}" /><figcaption>${escapeHtml(label)} — Generated from verified 3D CAD assembly (not an official engineering drawing)</figcaption></figure>`
      : '';

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>WS-01A Engineering Documentation Report — Hexagonal Waste Separator System</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #0b1014; color: #e8eef1; margin: 0; padding: 32px; line-height: 1.5; }
  .wrap { max-width: 1100px; margin: 0 auto; }
  header { border: 1px solid #2b4a3d; background: #10171d; padding: 24px; border-radius: 8px; margin-bottom: 24px; }
  .kicker { font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.12em; color: #46b980; text-transform: uppercase; }
  h1 { margin: 6px 0 12px; font-size: 28px; }
  h2 { font-size: 18px; color: #7fe0b2; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 6px; margin-top: 28px; }
  .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 14px; font-family: ui-monospace, monospace; font-size: 12px; }
  .meta div { background: #0a0f13; border: 1px solid rgba(255,255,255,0.08); padding: 10px 12px; border-radius: 4px; }
  .meta span { display: block; color: #8b9aa1; font-size: 10px; text-transform: uppercase; }
  .notice { border-left: 3px solid #e5a93c; background: #1c1810; padding: 12px 16px; border-radius: 4px; font-size: 13px; color: #efdcb4; margin: 16px 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
  th, td { border: 1px solid rgba(255,255,255,0.1); padding: 8px 10px; text-align: left; }
  th { background: #141c23; font-family: ui-monospace, monospace; font-size: 11px; color: #7fe0b2; }
  .mono { font-family: ui-monospace, monospace; font-size: 11px; }
  .num { text-align: right; font-family: ui-monospace, monospace; }
  .views { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin-top: 14px; }
  figure { margin: 0; background: #0a0f13; border: 1px solid rgba(255,255,255,0.1); padding: 10px; border-radius: 6px; }
  img { width: 100%; height: auto; display: block; border-radius: 3px; }
  figcaption { font-family: ui-monospace, monospace; font-size: 10px; color: #8b9aa1; margin-top: 8px; }
  ul { padding-left: 20px; }
  @media print { body { background: #fff; color: #111; } header, .meta div, figure { background: #fff; border-color: #ccc; } .notice { background: #fff8e6; color: #333; } th { background: #eee; color: #111; } th, td { border-color: #ccc; } h2, .kicker { color: #0e6f46; } }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="kicker">Engineering Documentation Report · CAD Baseline</div>
    <h1>Hexagonal Waste Separator System</h1>
    <div class="meta">
      <div><span>Drawing Number</span>WS-01A</div>
      <div><span>Organisation</span>Autowaste Solutions Inc.</div>
      <div><span>Drawing Date</span>October 2024</div>
      <div><span>Envelope (Z × X × Y)</span>450.00 × 250.00 × 216.51 mm</div>
      <div><span>Unique Components</span>23 Mechanical Parts</div>
      <div><span>Assembled Instances</span>50 Components</div>
    </div>
  </header>

  <div class="notice">
    <strong>Verification Notice:</strong> This report is generated directly from the verified mechanical 3D CAD assembly (units: millimeters, Z-up). Visualizations are generated CAD views, <em>not</em> official manufacturing or engineering drawings. Bounding-box values represent mesh geometry only and do not define tolerances.
  </div>

  <h2>1. Generated Orthographic &amp; Exploded Views</h2>
  <div class="views">
    ${imgBlock('Front Orthographic View (XZ)', viewDataUrls.front)}
    ${imgBlock('Side Orthographic View (YZ)', viewDataUrls.side)}
    ${imgBlock('Top Orthographic View (XY)', viewDataUrls.top)}
    ${imgBlock('Exploded Assembly Visualization', viewDataUrls.exploded)}
  </div>

  <h2>2. Mechanical Subsystems Summary</h2>
  <ul>
    <li><strong>Structural Frame &amp; Enclosure Panels:</strong> Hexagonal base, connector ring, upper rim, 18 × Ø10 mm corner rods, and 12 × 6.5 mm panels (3 fixed lower, 3 lower doors, 6 upper).</li>
    <li><strong>Carousel &amp; Four-Bin Configuration:</strong> Circular Ø184.00 mm platform supporting four identical 84° sector bins (~53.91 × 104.38 × 255.00 mm) labelled generically Bin 1–Bin 4 (waste categories to be confirmed).</li>
    <li><strong>Central Shaft Assembly:</strong> Three-part Ø16.00 mm vertical shaft (segments 1–3, with Ø39.00 mm driven gear flange on the upper segment).</li>
    <li><strong>Top-Mounted Gear Transmission:</strong> Upper gearbox tray, motor pinion (Ø14.00 mm, Ø4.00 mm bore), compound gear A (Ø20.00 / 29.00 mm), and compound gear B (Ø21.00 / 36.25 mm). Tooth counts and exact ratios are not verified.</li>
    <li><strong>Hopper &amp; Trapdoor Mechanism:</strong> Upper intake hopper, hinged trapdoor, tilted link bar, and 3 × 49 mm hinge pin. Actuator/servo hardware is not included in the CAD model.</li>
  </ul>

  <h2>3. Verified Component Schedule (23 Unique Parts)</h2>
  <table>
    <thead>
      <tr>
        <th>Component Name</th>
        <th>Subsystem</th>
        <th>Qty</th>
        <th>Bounds (mm)</th>
        <th>Triangles</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>

  <h2>4. Engineering Limitations &amp; Missing Specifications</h2>
  <ul>
    <li>Motor model, voltage, current, torque, RPM, and power rating are not specified in supplied CAD documentation.</li>
    <li>Gear tooth counts, module, pressure angle, and overall gear reduction ratio are unverified.</li>
    <li>Servo/actuator for the hinged trapdoor, brackets, bearings, bushings, fasteners, and screws are absent.</li>
    <li>Cameras, moisture probes, metal detector coils, LEDs, MCU, wiring, and power supplies are not included in the mechanical CAD model.</li>
    <li>Construction materials, surface finishes, bin volumetric capacity, and waste-category assignments are to be confirmed.</li>
    <li>Exact mechanical role of the lower pivot pin beneath the circular platform remains unidentified.</li>
  </ul>
</div>
</body>
</html>`;

  triggerBlobDownload(
    new Blob([html], { type: 'text/html;charset=utf-8' }),
    'WS-01A_Engineering_Documentation_Report.html',
  );
}
