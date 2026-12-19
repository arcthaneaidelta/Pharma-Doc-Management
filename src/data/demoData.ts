import type {
  ApprovalWorkflow,
  AppNotification,
  AuditEvent,
  ControlledDocument,
  ElectronicSignatureRecord,
  OrganizationSettings,
  PermissionKey,
  RoleDefinition,
  User,
} from '../types/dms';

export const ALL_PERMISSIONS: { key: PermissionKey; label: string; group: string }[] = [
  { key: 'view_documents', label: 'View Documents', group: 'Documents' },
  { key: 'create_documents', label: 'Create Documents', group: 'Documents' },
  { key: 'edit_documents', label: 'Edit Documents', group: 'Documents' },
  { key: 'delete_drafts', label: 'Delete Drafts', group: 'Documents' },
  { key: 'archive_documents', label: 'Archive Documents', group: 'Documents' },
  { key: 'start_workflows', label: 'Start Workflows', group: 'Approvals' },
  { key: 'approve_documents', label: 'Approve Documents', group: 'Approvals' },
  { key: 'reject_documents', label: 'Reject Documents', group: 'Approvals' },
  { key: 'apply_signatures', label: 'Apply Electronic Signatures', group: 'Approvals' },
  { key: 'view_audit_trail', label: 'View Audit Trail', group: 'Compliance' },
  { key: 'export_audit_records', label: 'Export Audit Records', group: 'Compliance' },
  { key: 'manage_users', label: 'Manage Users', group: 'Administration' },
  { key: 'manage_roles', label: 'Manage Roles', group: 'Administration' },
];

export function createInitialRoles(): RoleDefinition[] {
  return [
    {
      id: 'role-admin',
      name: 'System Administrator',
      description: 'Full platform configuration, user provisioning, role governance, and system oversight.',
      permissions: {
        view_documents: true,
        create_documents: true,
        edit_documents: true,
        delete_drafts: true,
        start_workflows: true,
        approve_documents: true,
        reject_documents: true,
        apply_signatures: true,
        view_audit_trail: true,
        export_audit_records: true,
        manage_users: true,
        manage_roles: true,
        archive_documents: true,
      },
    },
    {
      id: 'role-qa-manager',
      name: 'Quality Assurance Manager',
      description: 'Final quality release authority, workflow initiation, document authoring, and audit oversight.',
      permissions: {
        view_documents: true,
        create_documents: true,
        edit_documents: true,
        delete_drafts: true,
        start_workflows: true,
        approve_documents: true,
        reject_documents: true,
        apply_signatures: true,
        view_audit_trail: true,
        export_audit_records: true,
        manage_users: true,
        manage_roles: false,
        archive_documents: true,
      },
    },
    {
      id: 'role-doc-controller',
      name: 'Document Controller',
      description: 'Manages controlled document lifecycle, numbering, templates, distribution, and archival.',
      permissions: {
        view_documents: true,
        create_documents: true,
        edit_documents: true,
        delete_drafts: true,
        start_workflows: true,
        approve_documents: false,
        reject_documents: false,
        apply_signatures: false,
        view_audit_trail: true,
        export_audit_records: true,
        manage_users: false,
        manage_roles: false,
        archive_documents: true,
      },
    },
    {
      id: 'role-qa-reviewer',
      name: 'Quality Reviewer',
      description: 'Performs technical and GMP quality reviews, records annotations, and executes electronic approvals.',
      permissions: {
        view_documents: true,
        create_documents: true,
        edit_documents: true,
        delete_drafts: false,
        start_workflows: false,
        approve_documents: true,
        reject_documents: true,
        apply_signatures: true,
        view_audit_trail: true,
        export_audit_records: false,
        manage_users: false,
        manage_roles: false,
        archive_documents: false,
      },
    },
    {
      id: 'role-mfg-reviewer',
      name: 'Manufacturing Reviewer',
      description: 'Reviews manufacturing SOPs, batch records, and equipment cleaning instructions for floor accuracy.',
      permissions: {
        view_documents: true,
        create_documents: true,
        edit_documents: true,
        delete_drafts: false,
        start_workflows: false,
        approve_documents: true,
        reject_documents: true,
        apply_signatures: true,
        view_audit_trail: true,
        export_audit_records: false,
        manage_users: false,
        manage_roles: false,
        archive_documents: false,
      },
    },
    {
      id: 'role-reg-reviewer',
      name: 'Regulatory Affairs Reviewer',
      description: 'Verifies alignment with dossier commitments, pharmacopeial standards, and regulatory guidance.',
      permissions: {
        view_documents: true,
        create_documents: false,
        edit_documents: true,
        delete_drafts: false,
        start_workflows: false,
        approve_documents: true,
        reject_documents: true,
        apply_signatures: true,
        view_audit_trail: true,
        export_audit_records: true,
        manage_users: false,
        manage_roles: false,
        archive_documents: false,
      },
    },
    {
      id: 'role-readonly',
      name: 'Read-Only User',
      description: 'Authorized to inspect effective controlled documents for training and reference without edit or approval rights.',
      permissions: {
        view_documents: true,
        create_documents: false,
        edit_documents: false,
        delete_drafts: false,
        start_workflows: false,
        approve_documents: false,
        reject_documents: false,
        apply_signatures: false,
        view_audit_trail: false,
        export_audit_records: false,
        manage_users: false,
        manage_roles: false,
        archive_documents: false,
      },
    },
  ];
}

export function createInitialUsers(): User[] {
  return [
    {
      id: 'usr-alex',
      name: 'Alex Morgan',
      email: 'alex.morgan@helixor-demo.example',
      department: 'Quality Operations',
      roleId: 'role-qa-manager',
      roleName: 'Quality Assurance Manager',
      title: 'Quality Assurance Manager',
      status: 'Active',
      lastLogin: '2026-12-19 08:42 UTC',
      initials: 'AM',
    },
    {
      id: 'usr-sarah',
      name: 'Sarah Mitchell',
      email: 'sarah.mitchell@helixor-demo.example',
      department: 'Quality Assurance',
      roleId: 'role-qa-reviewer',
      roleName: 'Quality Reviewer',
      title: 'Senior QA Specialist',
      status: 'Active',
      lastLogin: '2026-12-19 08:15 UTC',
      initials: 'SM',
    },
    {
      id: 'usr-daniel',
      name: 'Daniel Brooks',
      email: 'daniel.brooks@helixor-demo.example',
      department: 'Manufacturing',
      roleId: 'role-mfg-reviewer',
      roleName: 'Manufacturing Reviewer',
      title: 'Manufacturing Lead — Suite B',
      status: 'Active',
      lastLogin: '2026-12-19 07:54 UTC',
      initials: 'DB',
    },
    {
      id: 'usr-emily',
      name: 'Emily Carter',
      email: 'emily.carter@helixor-demo.example',
      department: 'Regulatory Affairs',
      roleId: 'role-reg-reviewer',
      roleName: 'Regulatory Affairs Reviewer',
      title: 'Principal Regulatory Associate',
      status: 'Active',
      lastLogin: '2026-12-18 17:20 UTC',
      initials: 'EC',
    },
    {
      id: 'usr-james',
      name: 'James Wilson',
      email: 'james.wilson@helixor-demo.example',
      department: 'Document Control',
      roleId: 'role-doc-controller',
      roleName: 'Document Controller',
      title: 'Controlled Documentation Specialist',
      status: 'Active',
      lastLogin: '2026-12-19 08:05 UTC',
      initials: 'JW',
    },
    {
      id: 'usr-olivia',
      name: 'Olivia Bennett',
      email: 'olivia.bennett@helixor-demo.example',
      department: 'Quality Systems',
      roleId: 'role-admin',
      roleName: 'System Administrator',
      title: 'Quality Systems Administrator',
      status: 'Active',
      lastLogin: '2026-12-19 07:30 UTC',
      initials: 'OB',
    },
    {
      id: 'usr-priya',
      name: 'Priya Nair',
      email: 'priya.nair@helixor-demo.example',
      department: 'QC Analytical Lab',
      roleId: 'role-readonly',
      roleName: 'Read-Only User',
      title: 'Analytical QC Associate',
      status: 'Active',
      lastLogin: '2026-12-18 15:48 UTC',
      initials: 'PN',
    },
  ];
}

const SOP_0042_V1_HTML = `<h1>1. Purpose</h1>
<p>Establish standardized manual and automated cleaning instructions for stainless-steel drug product compounding vessels and transfer lines in Suite B.</p>
<h1>2. Scope</h1>
<p>Applies to all 316L stainless-steel mixing tanks (TK-201 through TK-204) used in parenteral drug formulation.</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Manufacturing Operators:</strong> Perform post-batch cleaning and complete cleaning logbook entries.</li>
  <li><strong>Quality Assurance:</strong> Review cleaning verification logs prior to next-batch clearance.</li>
</ul>
<h1>4. Procedure</h1>
<ol>
  <li>Drain residual product into designated waste collection drums.</li>
  <li>Perform pre-rinse using Purified Water at 40&deg;C for 10 minutes.</li>
  <li>Wash interior surfaces using 1.0% alkaline detergent solution.</li>
  <li>Perform final rinse with Water for Injection (WFI) until visual inspection shows no residue.</li>
</ol>`;

const SOP_0042_V2_HTML = `<h1>1. Purpose</h1>
<p>Establish standardized cleaning and sanitization procedures for stainless-steel drug product compounding vessels, transfer manifolds, and filling hoppers in Suite B.</p>
<h1>2. Scope</h1>
<p>Applies to all product-contact 316L stainless-steel mixing tanks (TK-201 through TK-204) and associated sanitary transfer lines used in parenteral formulation.</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Manufacturing Operators:</strong> Perform post-batch cleaning within 4 hours of batch completion and log parameters.</li>
  <li><strong>Quality Control:</strong> Collect final rinse samples for conductivity and bioburden verification.</li>
  <li><strong>Quality Assurance:</strong> Review completed cleaning records prior to line release.</li>
</ul>
<h1>4. Procedure</h1>
<ol>
  <li>Initiate dirty hold timer immediately upon batch transfer completion (maximum dirty hold time: 12 hours).</li>
  <li>Execute automated CIP pre-rinse with Purified Water at 45&deg;C &plusmn; 3&deg;C for 12 minutes.</li>
  <li>Circulate 1.5% validated alkaline detergent at 65&deg;C for 25 minutes.</li>
  <li>Perform manual dilute acetic acid neutralization rinse for hard-to-reach valve ports.</li>
  <li>Perform final rinse with Water for Injection (WFI) until inline conductivity reaches &le; 1.3 &mu;S/cm at 25&deg;C.</li>
  <li>Clean equipment hold time shall not exceed 48 hours prior to next production batch.</li>
</ol>`;

const SOP_0042_V3_HTML = `<h1>1. Purpose</h1>
<p>This Standard Operating Procedure defines the validated Clean-in-Place (CIP) and manual cleaning procedures for product-contact manufacturing equipment at Helixor Biopharmaceuticals to prevent cross-contamination and microbial proliferation.</p>
<h1>2. Scope</h1>
<p>Applies to all 316L stainless-steel compounding vessels (TK-201 through TK-204), sanitary transfer manifolds, and filling surge tanks within Grade C Manufacturing Suite B.</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Manufacturing Operators:</strong> Execute cleaning cycles in accordance with validated CIP recipes and record critical parameters in Form FRM-0031.</li>
  <li><strong>Quality Control Analysts:</strong> Collect final WFI rinse samples for conductivity and endotoxin testing.</li>
  <li><strong>Quality Assurance:</strong> Verify batch-to-batch cleaning clearance, evaluate deviations, and approve procedural updates.</li>
</ul>
<h1>4. Cleaning Procedure</h1>
<ol>
  <li>Record batch completion time and verify dirty hold duration does not exceed 12 hours prior to CIP initiation.</li>
  <li>Execute pre-rinse cycle using Purified Water at 45&deg;C &plusmn; 3&deg;C for 12 minutes to remove bulk product residue.</li>
  <li>Circulate 1.5% validated alkaline detergent (AlkaClean Pharma) at 65&deg;C &plusmn; 2&deg;C for 25 minutes at minimum flow velocity of 1.5 m/s.</li>
  <li>Perform manual dilute acetic acid neutralization rinse on auxiliary sampling ports and diaphragm valves.</li>
  <li>Conduct final rinse using Water for Injection (WFI) at 75&deg;C until inline conductivity reaches &le; 1.3 &mu;S/cm at 25&deg;C.</li>
  <li>Inspect all accessible product-contact surfaces visually under minimum 500 lux illumination for cleanliness and dryness.</li>
</ol>
<h1>5. Clean Hold Time &amp; Quality Control</h1>
<p>Cleaned equipment must be stored under positive filtered air purge. Validated clean hold time is 48 hours from final rinse completion. Rinse water conductivity and bioburden must meet specification SPEC-0014 before QA line clearance.</p>
<h1>6. References</h1>
<ul>
  <li>SPEC-0014 — Purified Water Conductivity &amp; TOC Specification</li>
  <li>SOP-0092 — Deviation Investigation Procedure</li>
  <li>POL-0009 — Data Integrity Policy</li>
</ul>`;

const SOP_0042_V3_TEXT = `1. Purpose
This Standard Operating Procedure defines the validated Clean-in-Place (CIP) and manual cleaning procedures for product-contact manufacturing equipment at Helixor Biopharmaceuticals to prevent cross-contamination and microbial proliferation.

2. Scope
Applies to all 316L stainless-steel compounding vessels (TK-201 through TK-204), sanitary transfer manifolds, and filling surge tanks within Grade C Manufacturing Suite B.

3. Responsibilities
- Manufacturing Operators: Execute cleaning cycles in accordance with validated CIP recipes and record critical parameters in Form FRM-0031.
- Quality Control Analysts: Collect final WFI rinse samples for conductivity and endotoxin testing.
- Quality Assurance: Verify batch-to-batch cleaning clearance, evaluate deviations, and approve procedural updates.

4. Cleaning Procedure
1. Record batch completion time and verify dirty hold duration does not exceed 12 hours prior to CIP initiation.
2. Execute pre-rinse cycle using Purified Water at 45 C +/- 3 C for 12 minutes to remove bulk product residue.
3. Circulate 1.5% validated alkaline detergent (AlkaClean Pharma) at 65 C +/- 2 C for 25 minutes at minimum flow velocity of 1.5 m/s.
4. Perform manual dilute acetic acid neutralization rinse on auxiliary sampling ports and diaphragm valves.
5. Conduct final rinse using Water for Injection (WFI) at 75 C until inline conductivity reaches <= 1.3 uS/cm at 25 C.
6. Inspect all accessible product-contact surfaces visually under minimum 500 lux illumination for cleanliness and dryness.

5. Clean Hold Time & Quality Control
Cleaned equipment must be stored under positive filtered air purge. Validated clean hold time is 48 hours from final rinse completion. Rinse water conductivity and bioburden must meet specification SPEC-0014 before QA line clearance.

6. References
- SPEC-0014 — Purified Water Conductivity & TOC Specification
- SOP-0092 — Deviation Investigation Procedure
- POL-0009 — Data Integrity Policy`;

const SOP_0042_V4_HTML = `<h1>1. Purpose</h1>
<p>This Standard Operating Procedure defines the validated Clean-in-Place (CIP) and targeted manual cleaning procedures for product-contact manufacturing equipment at Helixor Biopharmaceuticals to eliminate cross-contamination, active pharmaceutical ingredient carryover, and microbial proliferation.</p>
<h1>2. Scope</h1>
<p>Applies to all 316L stainless-steel compounding vessels (TK-201 through TK-206), sanitary transfer manifolds, automated CIP skids, and filling surge tanks within Grade C Manufacturing Suites B and C.</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Manufacturing Operators:</strong> Execute validated CIP recipes, verify spray-ball rotation pressure, and record contemporaneous parameters in electronic logbooks and Form FRM-0031.</li>
  <li><strong>Quality Control Analysts:</strong> Collect final WFI rinse and Total Organic Carbon (TOC) swab samples from designated worst-case sampling locations.</li>
  <li><strong>Quality Assurance:</strong> Verify batch-to-batch cleaning clearance, review electronic CIP batch printouts, evaluate deviations, and authorize equipment release.</li>
  <li><strong>Regulatory Affairs:</strong> Confirm cleaning validation limits align with current parenteral dossier commitments.</li>
</ul>
<h1>4. Cleaning Procedure</h1>
<ol>
  <li>Record batch completion time and verify dirty hold duration does not exceed 12 hours prior to CIP initiation.</li>
  <li>Execute pre-rinse cycle using Purified Water at 45&deg;C &plusmn; 3&deg;C for 15 minutes to remove bulk product residue.</li>
  <li>Circulate 1.5% validated alkaline detergent (AlkaClean Pharma) at 68&deg;C &plusmn; 2&deg;C for 25 minutes at minimum turbulent flow velocity of 1.8 m/s.</li>
  <li>Perform automated closed-loop WFI intermediate rinse to flush auxiliary sampling ports and diaphragm valves without manual acid handling.</li>
  <li>Conduct final rinse using Water for Injection (WFI) at 80&deg;C until inline conductivity reaches &le; 1.1 &mu;S/cm at 25&deg;C and inline TOC reads &le; 500 ppb.</li>
  <li>Perform automated compressed nitrogen blow-down followed by visual inspection under minimum 600 lux illumination for complete dryness.</li>
</ol>
<table>
  <thead>
    <tr><th>Verification Parameter</th><th>Acceptance Limit (Version 04)</th><th>Reference Standard</th></tr>
  </thead>
  <tbody>
    <tr><td>Final WFI Rinse Conductivity</td><td>&le; 1.1 &mu;S/cm at 25&deg;C</td><td>SPEC-0014 / USP &lt;645&gt;</td></tr>
    <tr><td>Total Organic Carbon (TOC) Swab</td><td>&le; 500 ppb</td><td>PROTOCOL-0044</td></tr>
    <tr><td>Validated Clean Hold Time</td><td>Maximum 72 hours (under HEPA purge)</td><td>CV-2026-011</td></tr>
    <tr><td>Visual Inspection Illumination</td><td>&ge; 600 lux, zero visible residue</td><td>SOP-0042 Sec. 4.6</td></tr>
  </tbody>
</table>
<h1>5. Clean Hold Time &amp; Quality Control</h1>
<p>Cleaned equipment must be stored under continuous positive HEPA-filtered air purge (&ge; 15 Pa). Following validation study CV-2026-011, the validated clean hold time is extended to 72 hours from final rinse completion. Rinse water conductivity, TOC swab recovery, and endotoxin results must meet SPEC-0014 before QA line clearance.</p>
<h1>6. References</h1>
<ul>
  <li>SPEC-0014 — Purified Water Conductivity &amp; TOC Specification</li>
  <li>PROTOCOL-0044 — Bioreactor Cleaning Validation Master Protocol</li>
  <li>SOP-0092 — Deviation Investigation Procedure</li>
  <li>POL-0009 — Data Integrity Policy</li>
</ul>`;

const SOP_0042_V4_TEXT = `1. Purpose
This Standard Operating Procedure defines the validated Clean-in-Place (CIP) and targeted manual cleaning procedures for product-contact manufacturing equipment at Helixor Biopharmaceuticals to eliminate cross-contamination, active pharmaceutical ingredient carryover, and microbial proliferation.

2. Scope
Applies to all 316L stainless-steel compounding vessels (TK-201 through TK-206), sanitary transfer manifolds, automated CIP skids, and filling surge tanks within Grade C Manufacturing Suites B and C.

3. Responsibilities
- Manufacturing Operators: Execute validated CIP recipes, verify spray-ball rotation pressure, and record contemporaneous parameters in electronic logbooks and Form FRM-0031.
- Quality Control Analysts: Collect final WFI rinse and Total Organic Carbon (TOC) swab samples from designated worst-case sampling locations.
- Quality Assurance: Verify batch-to-batch cleaning clearance, review electronic CIP batch printouts, evaluate deviations, and authorize equipment release.
- Regulatory Affairs: Confirm cleaning validation limits align with current parenteral dossier commitments.

4. Cleaning Procedure
1. Record batch completion time and verify dirty hold duration does not exceed 12 hours prior to CIP initiation.
2. Execute pre-rinse cycle using Purified Water at 45 C +/- 3 C for 15 minutes to remove bulk product residue.
3. Circulate 1.5% validated alkaline detergent (AlkaClean Pharma) at 68 C +/- 2 C for 25 minutes at minimum turbulent flow velocity of 1.8 m/s.
4. Perform automated closed-loop WFI intermediate rinse to flush auxiliary sampling ports and diaphragm valves without manual acid handling.
5. Conduct final rinse using Water for Injection (WFI) at 80 C until inline conductivity reaches <= 1.1 uS/cm at 25 C and inline TOC reads <= 500 ppb.
6. Perform automated compressed nitrogen blow-down followed by visual inspection under minimum 600 lux illumination for complete dryness.

5. Clean Hold Time & Quality Control
Cleaned equipment must be stored under continuous positive HEPA-filtered air purge (>= 15 Pa). Following validation study CV-2026-011, the validated clean hold time is extended to 72 hours from final rinse completion. Rinse water conductivity, TOC swab recovery, and endotoxin results must meet SPEC-0014 before QA line clearance.

6. References
- SPEC-0014 — Purified Water Conductivity & TOC Specification
- PROTOCOL-0044 — Bioreactor Cleaning Validation Master Protocol
- SOP-0092 — Deviation Investigation Procedure
- POL-0009 — Data Integrity Policy`;

function makeDocBody(title: string, purpose: string, scope: string, steps: string[], refs: string[]) {
  const html = `<h1>1. Purpose</h1>
<p>${purpose}</p>
<h1>2. Scope</h1>
<p>${scope}</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Department Lead:</strong> Ensure personnel are trained on the effective version prior to task execution.</li>
  <li><strong>Quality Assurance:</strong> Maintain oversight, approve revisions, and review associated compliance records.</li>
</ul>
<h1>4. Controlled Procedure</h1>
<ol>
${steps.map((s) => `  <li>${s}</li>`).join('\n')}
</ol>
<h1>5. References</h1>
<ul>
${refs.map((r) => `  <li>${r}</li>`).join('\n')}
</ul>`;

  const text = `1. Purpose
${purpose}

2. Scope
${scope}

3. Responsibilities
- Department Lead: Ensure personnel are trained on the effective version prior to task execution.
- Quality Assurance: Maintain oversight, approve revisions, and review associated compliance records.

4. Controlled Procedure
${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

5. References
${refs.map((r) => `- ${r}`).join('\n')}`;

  return { html, text, title };
}

export function createInitialDocuments(): ControlledDocument[] {
  const envV2 = makeDocBody(
    'Environmental Monitoring Procedure',
    'Establish routine viable and non-viable particulate monitoring across Grade A, B, C, and D cleanrooms.',
    'Covers all aseptic filling suites, compounding rooms, and airlocks at Helixor Biopharmaceuticals.',
    [
      'Verify calibration status of portable laser particle counters before entering classified areas.',
      'Collect non-viable particulate readings at 1.0 cubic meter per sample point during active operations.',
      'Expose TSA settle plates for maximum 4 hours and incubate at 30-35 C for 48 hours followed by 20-25 C for 72 hours.',
      'Escalate any action-limit excursion to Quality Assurance within 24 hours.',
    ],
    ['SOP-0092 — Deviation Investigation Procedure', 'WI-0054 — Laminar Flow Hood Disinfection Instructions']
  );

  const envV3 = makeDocBody(
    'Environmental Monitoring Procedure',
    'Establish continuous and routine viable and non-viable particulate monitoring across Grade A, B, C, and D cleanrooms aligned with EU GMP Annex 1 principles.',
    'Covers all aseptic filling suites, RABS isolators, compounding rooms, and material airlocks at Helixor Biopharmaceuticals.',
    [
      'Verify calibration status and zero-count filter verification of portable laser particle counters before entering classified areas.',
      'Maintain continuous non-viable particulate monitoring at Grade A critical filling zones throughout batch operations.',
      'Expose TSA settle plates for maximum 4 hours and execute dual-temperature incubation (30-35 C for 72 hours, then 20-25 C for 48 hours).',
      'Perform contact plate (RODAC) sampling on critical operator glove prints immediately following aseptic interventions.',
      'Escalate any Grade A alert or action-limit excursion to Quality Assurance within 4 hours via SOP-0092.',
    ],
    ['SOP-0092 — Deviation Investigation Procedure', 'WI-0054 — Laminar Flow Hood Disinfection Instructions', 'POL-0009 — Data Integrity Policy']
  );

  const wiSample = makeDocBody(
    'Laboratory Sample Handling',
    'Define chain-of-custody, accessioning, storage, and disposal procedures for in-process and finished product QC samples.',
    'Applies to all QC Analytical Chemistry and Microbiology laboratory personnel.',
    [
      'Verify tamper-evident seal integrity and sample label readability upon arrival at the QC sample reception bench.',
      'Log sample ID, lot number, storage condition, and receipt timestamp into the controlled laboratory register.',
      'Transfer refrigerated samples (2-8 C) into monitored stability chambers within 15 minutes of receipt.',
      'Retain reserve aliquots in accordance with batch retention schedules prior to authorized destruction.',
    ],
    ['POL-0009 — Data Integrity Policy', 'SOP-0077 — Cold Chain Storage and Temperature Excursion Response']
  );

  const polData = makeDocBody(
    'Data Integrity Policy',
    'Establish binding organizational standards ensuring all electronic and paper GMP records satisfy ALCOA+ data integrity attributes.',
    'Applies to all employees, contractors, laboratory systems, manufacturing execution records, and controlled document repositories.',
    [
      'Every regulated record must be attributable to a uniquely identified individual; shared user accounts are strictly prohibited.',
      'Entries must be recorded contemporaneously at the time the activity occurs; back-dating or post-hoc transcription is prohibited.',
      'Computerized systems maintaining GxP data must enforce automated, time-stamped audit trails capturing creation, modification, and deletion.',
      'Audit trails for critical quality decisions must be reviewed prior to batch or document release.',
    ],
    ['POL-0012 — Electronic Records and Signatures Governance Policy', 'SOP-0063 — Batch Manufacturing Record Review']
  );

  const bmrReview = makeDocBody(
    'Batch Manufacturing Record Review',
    'Standardize independent Production and Quality Assurance review of executed Batch Manufacturing Records prior to product disposition.',
    'Applies to all commercial and clinical parenteral batches produced at Helixor Biopharmaceuticals.',
    [
      'Confirm that every procedural step includes operator initials, verification signature where required, and contemporaneous timestamps.',
      'Reconcile issued, used, rejected, and destroyed packaging components and verify yield falls within validated tolerances.',
      'Verify all in-process deviations, environmental monitoring excursions, and OOS investigations are closed and linked.',
      'Complete final QA disposition checklist prior to lot release approval.',
    ],
    ['BMR-0115 — Sterile Fill-Finish Vial Batch Record (10 mL)', 'SOP-0092 — Deviation Investigation Procedure']
  );

  const deviation = makeDocBody(
    'Deviation Investigation Procedure',
    'Provide a structured methodology for documenting, classifying, investigating, and closing planned and unplanned GMP deviations.',
    'Applies to all manufacturing, packaging, warehouse, engineering, and laboratory quality events.',
    [
      'Contain affected material or equipment immediately and log the deviation record within 24 hours of discovery.',
      'Classify event criticality (Minor, Major, Critical) based on product quality, patient safety, and regulatory impact.',
      'Conduct structured root cause analysis (5-Why, Ishikawa) for Major and Critical events within 15 business days.',
      'Link verified Corrective and Preventive Actions (CAPA) under SOP-0119 prior to QA closure.',
    ],
    ['SOP-0119 — Corrective and Preventive Action (CAPA) Management', 'SOP-0104 — Change Control Procedure']
  );

  const changeCtrl = makeDocBody(
    'Change Control Procedure',
    'Ensure all proposed modifications to GMP facilities, utilities, equipment, analytical methods, and controlled documents undergo formal risk assessment before implementation.',
    'Covers all permanent and temporary changes affecting validated state or registered regulatory filings.',
    [
      'Submit formal Change Request describing current state, proposed change, and technical justification.',
      'Convene cross-functional impact assessment across QA, Manufacturing, Validation, and Regulatory Affairs.',
      'Execute approved pre-implementation action items including protocol qualification and SOP revisions.',
      'Verify effectiveness and obtain final QA closure approval prior to placing modified systems into GMP service.',
    ],
    ['SOP-0042 — Equipment Cleaning Procedure', 'PROTOCOL-0027 — Autoclave Steam Sterilization PQ Protocol']
  );

  const frmCal = makeDocBody(
    'Equipment Calibration Record',
    'Provide the controlled record template capturing as-found and as-left calibration measurements for critical GMP instrumentation.',
    'Used by Metrology and Engineering technicians across manufacturing suites and QC laboratories.',
    [
      'Record instrument asset ID, calibration standard NIST traceability certificate number, and expiration date.',
      'Document as-found readings across low, mid, and high operating range points prior to adjustment.',
      'If any reading exceeds tolerance limits, initiate an Out-of-Tolerance (OOT) assessment under SOP-0092.',
      'Affix updated calibration status label and obtain secondary Metrology review signature.',
    ],
    ['SOP-0042 — Equipment Cleaning Procedure', 'SOP-0092 — Deviation Investigation Procedure']
  );

  const specWater = makeDocBody(
    'Purified Water Conductivity & TOC Specification',
    'Establish chemical, physical, and microbiological acceptance specifications for Purified Water (PW) and Water for Injection (WFI) distribution loops.',
    'Applies to all QC water testing and continuous inline loop monitoring sensors.',
    [
      'WFI inline conductivity must not exceed 1.1 uS/cm at 25 C (USP <645> Stage 1 limit: 1.3 uS/cm; internal alert limit: 1.0 uS/cm).',
      'Total Organic Carbon (TOC) must remain <= 500 ppb with internal alert limit at 350 ppb.',
      'WFI bacterial endotoxins must remain < 0.25 EU/mL and bioburden <= 10 CFU/100 mL.',
      'Immediately notify Facilities and QA upon any alert or action limit breach.',
    ],
    ['SOP-0042 — Equipment Cleaning Procedure', 'SOP-0018 — Environmental Monitoring Procedure']
  );

  const protoAutoclave = makeDocBody(
    'Autoclave Steam Sterilization PQ Protocol',
    'Verify saturated steam penetration, heat distribution uniformity, and biological indicator lethality across worst-case sterilization loads.',
    'Applies to Steam Sterilizer ST-102 serving Aseptic Filling Suite A.',
    [
      'Place 16 calibrated Type-T thermocouples and Geobacillus stearothermophilus biological indicators at mapped cold spots.',
      'Execute three consecutive sterilization cycles at 121.5 C for 30 minutes minimum exposure.',
      'Confirm minimum F0 >= 15 minutes across all probes and zero biological indicator growth after 7-day incubation.',
      'Compile qualification summary report for Validation and Quality Assurance approval.',
    ],
    ['SOP-0104 — Change Control Procedure', 'BMR-0115 — Sterile Fill-Finish Vial Batch Record (10 mL)']
  );

  const bmrFill = makeDocBody(
    'Sterile Fill-Finish Vial Batch Record (10 mL)',
    'Master controlled execution record for aseptic filling, stoppering, and aluminum overseal crimping of 10 mL sterile parenteral vials.',
    'Used in Grade A RABS Filling Line 02 for commercial batch manufacturing.',
    [
      'Verify room line clearance, sterile component autoclave release, and environmental monitoring readiness.',
      'Perform pre-use sterile filter integrity testing (bubble point verification) before aseptic filtration.',
      'Conduct in-process fill weight checks every 30 minutes (target 10.20 mL +/- 0.15 mL).',
      'Perform post-use filter integrity verification and 100% visual inspection of finished vials.',
    ],
    ['SOP-0063 — Batch Manufacturing Record Review', 'SOP-0018 — Environmental Monitoring Procedure']
  );

  const capa = makeDocBody(
    'Corrective and Preventive Action (CAPA) Management',
    'Define the closed-loop system for investigating systemic quality issues, implementing corrective/preventive actions, and verifying sustained effectiveness.',
    'Applies across all Helixor Biopharmaceuticals GMP operational departments.',
    [
      'Evaluate recurring deviations, audit observations, and trend reports to determine CAPA initiation criteria.',
      'Define SMART corrective and preventive actions with assigned owners and realistic target completion dates.',
      'Complete effectiveness verification checks at 90 or 180 days post-implementation using objective data.',
      'Present CAPA health metrics during quarterly Quality Management Review.',
    ],
    ['SOP-0092 — Deviation Investigation Procedure', 'POL-0009 — Data Integrity Policy']
  );

  const wiHood = makeDocBody(
    'Laminar Flow Hood Disinfection Instructions',
    'Detail daily, pre-session, and weekly sporicidal disinfection procedures for ISO Class 5 laminar airflow workstations.',
    'Applies to all QC Microbiology analysts and aseptic preparation technicians.',
    [
      'Confirm laminar airflow differential pressure gauge reads within validated operating range.',
      'Wipe interior stainless-steel surfaces top-to-bottom and back-to-front using sterile 70% IPA.',
      'Apply validated sporicidal agent weekly with 10-minute wet contact time followed by WFI wipe-down to prevent corrosion.',
      'Record disinfectant lot numbers, expiration dates, and technician attribution in the workstation log.',
    ],
    ['SOP-0018 — Environmental Monitoring Procedure']
  );

  const coldChain = makeDocBody(
    'Cold Chain Storage and Temperature Excursion Response',
    'Establish continuous temperature monitoring and excursion containment protocols for 2-8 C and -20 C biologics storage units.',
    'Applies to Warehouse Cold Rooms, QC stability chambers, and clinical distribution depots.',
    [
      'Monitor validated continuous data loggers with automated 24/7 alarm escalation thresholds.',
      'Upon excursion alarm, physically quarantine affected inventory and transfer to backup qualified storage unit.',
      'Extract calibrated temperature excursion profile and submit to Stability & QA for thermal budget assessment.',
      'Document final disposition prior to releasing quarantined material.',
    ],
    ['WI-0081 — Laboratory Sample Handling', 'SOP-0092 — Deviation Investigation Procedure']
  );

  const polEsig = makeDocBody(
    'Electronic Records and Signatures Governance Policy',
    'Define governance principles for electronic record security, user attribution, signature meaning, and system validation lifecycle.',
    'Applies to all GxP computerized systems operated by Helixor Biopharmaceuticals.',
    [
      'Electronic signatures shall unambiguously display printed signer name, date/time, and the meaning associated with the signature.',
      'Signing events require re-authentication of the logged-in user identity to prevent unauthorized execution.',
      'Audit trail records must remain protected from unauthorized editing and retained for the full regulatory retention period.',
      'All GxP computerized systems undergo risk-based Computer System Validation (CSV) prior to production release.',
    ],
    ['POL-0009 — Data Integrity Policy']
  );

  const rawSampling = makeDocBody(
    'Raw Material Sampling and Quarantine Procedure',
    'Define statistical sampling plans, clean booth sampling controls, and quarantine status labeling for incoming excipients and APIs.',
    'Applies to Receiving Warehouse and Quality Control Sampling Team.',
    [
      'Verify supplier Certificate of Analysis (CoA), shipping seal integrity, and container damage upon dock receipt.',
      'Apply yellow QUARANTINE labels to every received container prior to moving into controlled sampling staging.',
      'Sample containers under unidirectional downflow sampling booth using sterile single-use thieves.',
      'Maintain quarantine status until QC analytical testing confirms full specification conformance and QA applies green RELEASED tags.',
    ],
    ['WI-0081 — Laboratory Sample Handling', 'SOP-0092 — Deviation Investigation Procedure']
  );

  const protoClean = makeDocBody(
    'Bioreactor Cleaning Validation Master Protocol',
    'Establish worst-case matrixing, swab recovery validation, and MACO calculations for multi-product 2,000L bioreactor cleaning validation.',
    'Covers upstream bioprocessing suites and shared harvest manifolds.',
    [
      'Calculate Maximum Allowable Carryover (MACO) based on health-based exposure limits (PDE) and therapeutic dose.',
      'Validate swab recovery efficiency (>= 70%) on 316L stainless steel and EPDM elastomer coupons.',
      'Execute three consecutive full-scale cleaning validation runs with TOC, specific API assay, and endotoxin verification.',
      'Establish ongoing routine verification parameters incorporated into SOP-0042.',
    ],
    ['SOP-0042 — Equipment Cleaning Procedure', 'SPEC-0014 — Purified Water Conductivity & TOC Specification']
  );

  return [
    {
      id: 'SOP-0042',
      title: 'Equipment Cleaning Procedure',
      type: 'SOP',
      department: 'Manufacturing',
      ownerId: 'usr-alex',
      ownerName: 'Alex Morgan',
      classification: 'GMP Critical',
      currentVersion: '04',
      status: 'Under Review',
      description: 'Validated CIP and manual cleaning protocol for Grade C stainless-steel compounding vessels and transfer lines.',
      createdAt: '2024-03-14',
      lastModified: '2026-12-17',
      effectiveDate: '2026-12-28',
      nextReviewDate: '2027-06-28',
      reviewPeriodMonths: 6,
      relatedDocumentIds: ['SPEC-0014', 'PROTOCOL-0044', 'FRM-0031', 'SOP-0092'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0042-01',
          documentId: 'SOP-0042',
          versionNumber: '01',
          authorId: 'usr-daniel',
          authorName: 'Daniel Brooks',
          createdAt: '2024-03-14 09:30 UTC',
          changeSummary: 'Initial controlled release for Suite B compounding vessel cleaning.',
          status: 'Archived',
          contentHtml: SOP_0042_V1_HTML,
          contentText: SOP_0042_V1_HTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          comments: [],
        },
        {
          id: 'ver-0042-02',
          documentId: 'SOP-0042',
          versionNumber: '02',
          authorId: 'usr-daniel',
          authorName: 'Daniel Brooks',
          createdAt: '2025-01-22 14:10 UTC',
          changeSummary: 'Added automated CIP pre-rinse recipe, 12-hour dirty hold time, and 48-hour clean hold limit.',
          status: 'Archived',
          contentHtml: SOP_0042_V2_HTML,
          contentText: SOP_0042_V2_HTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          comments: [],
        },
        {
          id: 'ver-0042-03',
          documentId: 'SOP-0042',
          versionNumber: '03',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2025-11-05 11:20 UTC',
          changeSummary: 'Added quality control rinse verification section and cross-referenced SPEC-0014.',
          status: 'Effective',
          contentHtml: SOP_0042_V3_HTML,
          contentText: SOP_0042_V3_TEXT,
          comments: [],
        },
        {
          id: 'ver-0042-04',
          documentId: 'SOP-0042',
          versionNumber: '04',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2026-12-17 15:40 UTC',
          changeSummary: 'Extended clean hold time to 72h per CV-2026-011, tightened WFI conductivity to <= 1.1 uS/cm, added inline TOC <= 500 ppb, removed manual acid rinse.',
          status: 'Under Review',
          contentHtml: SOP_0042_V4_HTML,
          contentText: SOP_0042_V4_TEXT,
          comments: [
            {
              id: 'cmt-42-1',
              authorId: 'usr-sarah',
              authorName: 'Sarah Mitchell',
              authorRole: 'Quality Reviewer',
              section: 'Section 4 — Cleaning Procedure',
              text: 'Confirmed inline TOC limit of <= 500 ppb aligns with SPEC-0014 and recent cleaning validation study CV-2026-011.',
              timestamp: '2026-12-18 10:12 UTC',
              resolved: false,
              type: 'comment',
            },
            {
              id: 'cmt-42-2',
              authorId: 'usr-daniel',
              authorName: 'Daniel Brooks',
              authorRole: 'Manufacturing Reviewer',
              section: 'Section 4.3 — Flow Velocity',
              text: 'Recommend explicitly noting spray-ball rotation verification on the electronic CIP printout checklist.',
              timestamp: '2026-12-18 14:25 UTC',
              resolved: false,
              type: 'suggestion',
              suggestionText: 'Verify spray-ball differential pressure and rotation interlock log on the electronic CIP printout.',
              suggestionStatus: 'open',
            },
          ],
        },
      ],
    },
    {
      id: 'SOP-0018',
      title: 'Environmental Monitoring Procedure',
      type: 'SOP',
      department: 'Quality Control',
      ownerId: 'usr-sarah',
      ownerName: 'Sarah Mitchell',
      classification: 'GMP Critical',
      currentVersion: '03',
      status: 'Under Review',
      description: 'Viable and non-viable particulate monitoring across Grade A–D cleanrooms aligned with Annex 1.',
      createdAt: '2024-06-09',
      lastModified: '2026-12-15',
      effectiveDate: '2026-12-30',
      nextReviewDate: '2027-12-30',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['WI-0054', 'SOP-0092', 'SPEC-0014'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0018-02',
          documentId: 'SOP-0018',
          versionNumber: '02',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2025-07-14 09:00 UTC',
          changeSummary: 'Annual review; clarified settle plate exposure limits.',
          status: 'Effective',
          contentHtml: envV2.html,
          contentText: envV2.text,
          comments: [],
        },
        {
          id: 'ver-0018-03',
          documentId: 'SOP-0018',
          versionNumber: '03',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2026-12-15 11:30 UTC',
          changeSummary: 'Added continuous Grade A monitoring requirements, glove print RODAC sampling, and 4-hour excursion escalation.',
          status: 'Under Review',
          contentHtml: envV3.html,
          contentText: envV3.text,
          comments: [],
        },
      ],
    },
    {
      id: 'WI-0081',
      title: 'Laboratory Sample Handling',
      type: 'WI',
      department: 'QC Analytical Lab',
      ownerId: 'usr-james',
      ownerName: 'James Wilson',
      classification: 'Laboratory',
      currentVersion: '02',
      status: 'Draft',
      description: 'Chain-of-custody, accessioning, cold storage transfer, and retention rules for QC analytical samples.',
      createdAt: '2025-02-19',
      lastModified: '2026-12-18',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-02-19',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0077', 'POL-0009'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0081-01',
          documentId: 'WI-0081',
          versionNumber: '01',
          authorId: 'usr-james',
          authorName: 'James Wilson',
          createdAt: '2025-02-19 10:15 UTC',
          changeSummary: 'Initial work instruction release for QC reception bench.',
          status: 'Effective',
          contentHtml: wiSample.html,
          contentText: wiSample.text,
          comments: [],
        },
        {
          id: 'ver-0081-02',
          documentId: 'WI-0081',
          versionNumber: '02',
          authorId: 'usr-james',
          authorName: 'James Wilson',
          createdAt: '2026-12-18 16:05 UTC',
          changeSummary: 'Draft update adding LIMS barcode scan verification step.',
          status: 'Draft',
          contentHtml: wiSample.html.replace('controlled laboratory register', 'validated LIMS barcode register'),
          contentText: wiSample.text.replace('controlled laboratory register', 'validated LIMS barcode register'),
          comments: [],
        },
      ],
    },
    {
      id: 'POL-0009',
      title: 'Data Integrity Policy',
      type: 'POL',
      department: 'Quality Operations',
      ownerId: 'usr-alex',
      ownerName: 'Alex Morgan',
      classification: 'Regulatory',
      currentVersion: '05',
      status: 'Effective',
      description: 'Enterprise ALCOA+ governance policy covering electronic and paper regulated records.',
      createdAt: '2022-04-01',
      lastModified: '2026-10-12',
      effectiveDate: '2026-10-15',
      nextReviewDate: '2027-10-15',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['POL-0012', 'SOP-0063', 'SOP-0042'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0009-04',
          documentId: 'POL-0009',
          versionNumber: '04',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2025-10-08 09:00 UTC',
          changeSummary: 'Annual governance policy update.',
          status: 'Archived',
          contentHtml: polData.html,
          contentText: polData.text,
          comments: [],
        },
        {
          id: 'ver-0009-05',
          documentId: 'POL-0009',
          versionNumber: '05',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2026-10-12 13:20 UTC',
          changeSummary: 'Strengthened audit trail review frequency before batch release.',
          status: 'Effective',
          contentHtml: polData.html,
          contentText: polData.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0063',
      title: 'Batch Manufacturing Record Review',
      type: 'SOP',
      department: 'Quality Assurance',
      ownerId: 'usr-sarah',
      ownerName: 'Sarah Mitchell',
      classification: 'GMP Critical',
      currentVersion: '01',
      status: 'Awaiting Approval',
      description: 'Standardized Production and QA review workflow for executed Batch Manufacturing Records.',
      createdAt: '2026-11-28',
      lastModified: '2026-12-16',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-12-20',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['BMR-0115', 'SOP-0092'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0063-01',
          documentId: 'SOP-0063',
          versionNumber: '01',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2026-11-28 11:00 UTC',
          changeSummary: 'Initial draft prepared for hybrid review and QA Manager final approval.',
          status: 'Awaiting Approval',
          contentHtml: bmrReview.html,
          contentText: bmrReview.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0092',
      title: 'Deviation Investigation Procedure',
      type: 'SOP',
      department: 'Quality Assurance',
      ownerId: 'usr-alex',
      ownerName: 'Alex Morgan',
      classification: 'GMP Critical',
      currentVersion: '03',
      status: 'Effective',
      description: 'Classification, root cause investigation, and closure procedure for GMP quality events.',
      createdAt: '2023-12-20',
      lastModified: '2025-12-28',
      effectiveDate: '2026-01-02',
      nextReviewDate: '2027-01-02',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0119', 'SOP-0104', 'SOP-0042'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0092-03',
          documentId: 'SOP-0092',
          versionNumber: '03',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2025-12-28 15:00 UTC',
          changeSummary: 'Updated criticality matrix and 15-business-day RCA target.',
          status: 'Effective',
          contentHtml: deviation.html,
          contentText: deviation.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0104',
      title: 'Change Control Procedure',
      type: 'SOP',
      department: 'Regulatory Affairs',
      ownerId: 'usr-emily',
      ownerName: 'Emily Carter',
      classification: 'Regulatory',
      currentVersion: '02',
      status: 'Under Review',
      description: 'Formal cross-functional risk assessment and implementation control for GMP changes.',
      createdAt: '2024-09-12',
      lastModified: '2026-12-14',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-12-14',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0042', 'PROTOCOL-0027'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0104-01',
          documentId: 'SOP-0104',
          versionNumber: '01',
          authorId: 'usr-emily',
          authorName: 'Emily Carter',
          createdAt: '2024-09-12 09:40 UTC',
          changeSummary: 'Initial change control SOP.',
          status: 'Effective',
          contentHtml: changeCtrl.html,
          contentText: changeCtrl.text,
          comments: [],
        },
        {
          id: 'ver-0104-02',
          documentId: 'SOP-0104',
          versionNumber: '02',
          authorId: 'usr-emily',
          authorName: 'Emily Carter',
          createdAt: '2026-12-14 14:50 UTC',
          changeSummary: 'Added post-approval regulatory filing impact screening checklist.',
          status: 'Under Review',
          contentHtml: changeCtrl.html,
          contentText: changeCtrl.text,
          comments: [],
        },
      ],
    },
    {
      id: 'FRM-0031',
      title: 'Equipment Calibration Record',
      type: 'FRM',
      department: 'Engineering',
      ownerId: 'usr-daniel',
      ownerName: 'Daniel Brooks',
      classification: 'Operational',
      currentVersion: '01',
      status: 'Draft',
      description: 'Controlled form capturing as-found/as-left calibration readings and NIST certificate references.',
      createdAt: '2026-12-10',
      lastModified: '2026-12-16',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-12-10',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0042', 'SOP-0092'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0031-01',
          documentId: 'FRM-0031',
          versionNumber: '01',
          authorId: 'usr-daniel',
          authorName: 'Daniel Brooks',
          createdAt: '2026-12-10 10:00 UTC',
          changeSummary: 'Initial form draft.',
          status: 'Draft',
          contentHtml: frmCal.html,
          contentText: frmCal.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SPEC-0014',
      title: 'Purified Water Conductivity & TOC Specification',
      type: 'SPEC',
      department: 'Quality Control',
      ownerId: 'usr-sarah',
      ownerName: 'Sarah Mitchell',
      classification: 'Laboratory',
      currentVersion: '04',
      status: 'Effective',
      description: 'Chemical and microbiological specifications for PW and WFI utility loops.',
      createdAt: '2023-05-18',
      lastModified: '2026-08-22',
      effectiveDate: '2026-09-01',
      nextReviewDate: '2027-09-01',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0042', 'SOP-0018'],
      fileFormat: 'PDF',
      versions: [
        {
          id: 'ver-0014-04',
          documentId: 'SPEC-0014',
          versionNumber: '04',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2026-08-22 11:35 UTC',
          changeSummary: 'Tightened WFI internal alert limit to 1.0 uS/cm and TOC alert limit to 350 ppb.',
          status: 'Effective',
          contentHtml: specWater.html,
          contentText: specWater.text,
          comments: [],
        },
      ],
    },
    {
      id: 'PROTOCOL-0027',
      title: 'Autoclave Steam Sterilization PQ Protocol',
      type: 'PROTOCOL',
      department: 'Validation',
      ownerId: 'usr-daniel',
      ownerName: 'Daniel Brooks',
      classification: 'GMP Critical',
      currentVersion: '02',
      status: 'Effective',
      description: 'Performance Qualification protocol for Steam Sterilizer ST-102 covering three worst-case loads.',
      createdAt: '2025-04-04',
      lastModified: '2026-06-19',
      effectiveDate: '2026-06-25',
      nextReviewDate: '2027-06-25',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0104', 'BMR-0115'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0027-02',
          documentId: 'PROTOCOL-0027',
          versionNumber: '02',
          authorId: 'usr-daniel',
          authorName: 'Daniel Brooks',
          createdAt: '2026-06-19 13:10 UTC',
          changeSummary: 'Added stopper bowl load configuration.',
          status: 'Effective',
          contentHtml: protoAutoclave.html,
          contentText: protoAutoclave.text,
          comments: [],
        },
      ],
    },
    {
      id: 'BMR-0115',
      title: 'Sterile Fill-Finish Vial Batch Record (10 mL)',
      type: 'BMR',
      department: 'Manufacturing',
      ownerId: 'usr-daniel',
      ownerName: 'Daniel Brooks',
      classification: 'GMP Critical',
      currentVersion: '03',
      status: 'Effective',
      description: 'Master batch record for aseptic filling, stoppering, and crimping on Filling Line 02.',
      createdAt: '2024-11-02',
      lastModified: '2026-09-30',
      effectiveDate: '2026-10-05',
      nextReviewDate: '2027-10-05',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0063', 'SOP-0018'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0115-03',
          documentId: 'BMR-0115',
          versionNumber: '03',
          authorId: 'usr-daniel',
          authorName: 'Daniel Brooks',
          createdAt: '2026-09-30 16:40 UTC',
          changeSummary: 'Incorporated pre-use post-sterilization integrity testing (PUPSIT) checkpoint.',
          status: 'Effective',
          contentHtml: bmrFill.html,
          contentText: bmrFill.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0119',
      title: 'Corrective and Preventive Action (CAPA) Management',
      type: 'SOP',
      department: 'Quality Operations',
      ownerId: 'usr-alex',
      ownerName: 'Alex Morgan',
      classification: 'Quality Controlled',
      currentVersion: '04',
      status: 'Effective',
      description: 'Closed-loop CAPA initiation, root cause verification, and effectiveness check procedure.',
      createdAt: '2023-07-11',
      lastModified: '2026-05-14',
      effectiveDate: '2026-05-20',
      nextReviewDate: '2027-01-15',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0092', 'POL-0009'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0119-04',
          documentId: 'SOP-0119',
          versionNumber: '04',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2026-05-14 09:45 UTC',
          changeSummary: 'Added 90/180-day effectiveness check criteria.',
          status: 'Effective',
          contentHtml: capa.html,
          contentText: capa.text,
          comments: [],
        },
      ],
    },
    {
      id: 'WI-0054',
      title: 'Laminar Flow Hood Disinfection Instructions',
      type: 'WI',
      department: 'Quality Control',
      ownerId: 'usr-sarah',
      ownerName: 'Sarah Mitchell',
      classification: 'Laboratory',
      currentVersion: '02',
      status: 'Effective',
      description: 'Daily IPA and weekly sporicidal disinfection instructions for ISO Class 5 workstations.',
      createdAt: '2024-08-19',
      lastModified: '2026-03-11',
      effectiveDate: '2026-03-15',
      nextReviewDate: '2027-03-15',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0018'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0054-02',
          documentId: 'WI-0054',
          versionNumber: '02',
          authorId: 'usr-sarah',
          authorName: 'Sarah Mitchell',
          createdAt: '2026-03-11 10:20 UTC',
          changeSummary: 'Added WFI residue rinse following sporicidal contact time.',
          status: 'Effective',
          contentHtml: wiHood.html,
          contentText: wiHood.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0077',
      title: 'Cold Chain Storage and Temperature Excursion Response',
      type: 'SOP',
      department: 'Quality Operations',
      ownerId: 'usr-james',
      ownerName: 'James Wilson',
      classification: 'GMP Critical',
      currentVersion: '03',
      status: 'Expired',
      description: 'Continuous monitoring and excursion quarantine protocol for 2–8°C and -20°C biologics storage.',
      createdAt: '2023-11-30',
      lastModified: '2025-11-28',
      effectiveDate: '2025-12-01',
      nextReviewDate: '2026-12-01',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['WI-0081', 'SOP-0092'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0077-03',
          documentId: 'SOP-0077',
          versionNumber: '03',
          authorId: 'usr-james',
          authorName: 'James Wilson',
          createdAt: '2025-11-28 14:15 UTC',
          changeSummary: 'Past periodic review window — requires renewal revision.',
          status: 'Expired',
          contentHtml: coldChain.html,
          contentText: coldChain.text,
          comments: [],
        },
      ],
    },
    {
      id: 'POL-0012',
      title: 'Electronic Records and Signatures Governance Policy',
      type: 'POL',
      department: 'Quality Systems',
      ownerId: 'usr-olivia',
      ownerName: 'Olivia Bennett',
      classification: 'Regulatory',
      currentVersion: '02',
      status: 'Effective',
      description: 'Corporate governance controls for computerized systems, electronic attribution, and validation.',
      createdAt: '2024-01-20',
      lastModified: '2026-02-10',
      effectiveDate: '2026-02-15',
      nextReviewDate: '2027-02-15',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['POL-0009'],
      fileFormat: 'PDF',
      versions: [
        {
          id: 'ver-0012-02',
          documentId: 'POL-0012',
          versionNumber: '02',
          authorId: 'usr-olivia',
          authorName: 'Olivia Bennett',
          createdAt: '2026-02-10 11:05 UTC',
          changeSummary: 'Updated periodic user access review interval to semi-annual.',
          status: 'Effective',
          contentHtml: polEsig.html,
          contentText: polEsig.text,
          comments: [],
        },
      ],
    },
    {
      id: 'SOP-0131',
      title: 'Raw Material Sampling and Quarantine Procedure',
      type: 'SOP',
      department: 'Quality Control',
      ownerId: 'usr-james',
      ownerName: 'James Wilson',
      classification: 'Quality Controlled',
      currentVersion: '01',
      status: 'Rejected',
      description: 'Incoming excipient and API statistical sampling, booth containment, and quarantine labeling.',
      createdAt: '2026-12-02',
      lastModified: '2026-12-16',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-12-02',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['WI-0081', 'SOP-0092'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0131-01',
          documentId: 'SOP-0131',
          versionNumber: '01',
          authorId: 'usr-james',
          authorName: 'James Wilson',
          createdAt: '2026-12-02 10:40 UTC',
          changeSummary: 'Initial draft rejected during Regulatory Affairs review due to missing reduced-testing qualification criteria.',
          status: 'Rejected',
          contentHtml: rawSampling.html,
          contentText: rawSampling.text,
          comments: [],
        },
      ],
    },
    {
      id: 'PROTOCOL-0044',
      title: 'Bioreactor Cleaning Validation Master Protocol',
      type: 'PROTOCOL',
      department: 'Validation',
      ownerId: 'usr-alex',
      ownerName: 'Alex Morgan',
      classification: 'GMP Critical',
      currentVersion: '01',
      status: 'Draft',
      description: 'Worst-case matrixing, swab recovery validation, and MACO criteria for 2,000L bioreactors.',
      createdAt: '2026-12-12',
      lastModified: '2026-12-18',
      effectiveDate: 'Pending',
      nextReviewDate: '2027-12-12',
      reviewPeriodMonths: 12,
      relatedDocumentIds: ['SOP-0042', 'SPEC-0014'],
      fileFormat: 'DOCX',
      versions: [
        {
          id: 'ver-0044-01',
          documentId: 'PROTOCOL-0044',
          versionNumber: '01',
          authorId: 'usr-alex',
          authorName: 'Alex Morgan',
          createdAt: '2026-12-12 09:20 UTC',
          changeSummary: 'Draft master cleaning validation protocol.',
          status: 'Draft',
          contentHtml: protoClean.html,
          contentText: protoClean.text,
          comments: [],
        },
      ],
    },
  ];
}

export function createInitialSignatures(): ElectronicSignatureRecord[] {
  return [
    {
      id: 'SIG-2026-0081',
      signerId: 'usr-sarah',
      signerName: 'Sarah Mitchell',
      signerRole: 'Quality Reviewer',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      meaning: 'I have reviewed this document and approve its content.',
      decision: 'Approved',
      timestamp: '2026-12-16 14:18 UTC',
      authMethod: 'Simulated Password Re-Entry (Demo)',
      comment: 'Verified alignment with sterile fill-finish batch review checklist.',
      illustrativeChecksum: 'DEMO-SHA256-7F4A9C12E8B0',
    },
    {
      id: 'SIG-2026-0082',
      signerId: 'usr-daniel',
      signerName: 'Daniel Brooks',
      signerRole: 'Manufacturing Reviewer',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      meaning: 'I have reviewed this document and approve its content.',
      decision: 'Approved',
      timestamp: '2026-12-17 09:42 UTC',
      authMethod: 'Simulated Password Re-Entry (Demo)',
      comment: 'Confirmed reconciliation steps match Suite B operations.',
      illustrativeChecksum: 'DEMO-SHA256-3C91D4A7E2F5',
    },
    {
      id: 'SIG-2026-0083',
      signerId: 'usr-sarah',
      signerName: 'Sarah Mitchell',
      signerRole: 'Quality Reviewer',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      workflowId: 'WF-2026-018',
      meaning: 'I have reviewed this document and approve its content.',
      decision: 'Approved',
      timestamp: '2026-12-17 16:05 UTC',
      authMethod: 'Simulated Password Re-Entry (Demo)',
      comment: 'Dual-temperature incubation sequence verified against QC Microbiology SOP.',
      illustrativeChecksum: 'DEMO-SHA256-91E2A4B6C7D8',
    },
    {
      id: 'SIG-2026-0079',
      signerId: 'usr-emily',
      signerName: 'Emily Carter',
      signerRole: 'Regulatory Affairs Reviewer',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      workflowId: 'WF-2026-131',
      meaning: 'I reject this document version pending mandatory revisions.',
      decision: 'Rejected',
      timestamp: '2026-12-16 11:30 UTC',
      authMethod: 'Simulated Password Re-Entry (Demo)',
      comment: 'Section 4 must define reduced-testing supplier qualification criteria per ICH Q7 before approval.',
      illustrativeChecksum: 'DEMO-SHA256-5B8E1F04A2C9',
    },
    {
      id: 'SIG-2026-0064',
      signerId: 'usr-alex',
      signerName: 'Alex Morgan',
      signerRole: 'Quality Assurance Manager',
      documentId: 'POL-0009',
      documentTitle: 'Data Integrity Policy',
      documentVersion: '05',
      workflowId: 'WF-2026-009',
      meaning: 'I grant final quality release approval for this controlled document.',
      decision: 'Final Approved',
      timestamp: '2026-10-14 16:00 UTC',
      authMethod: 'Simulated Password Re-Entry (Demo)',
      comment: 'Released for site-wide training and effective date 2026-10-15.',
      illustrativeChecksum: 'DEMO-SHA256-1A7C8E40B9F2',
    },
  ];
}

export function createInitialWorkflows(): ApprovalWorkflow[] {
  return [
    {
      id: 'WF-2026-042',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      type: 'Parallel',
      approvalRule: 'all_must_approve',
      status: 'In Progress',
      initiatedById: 'usr-alex',
      initiatedByName: 'Alex Morgan',
      initiatedAt: '2026-12-17 16:00 UTC',
      dueDate: '2026-12-24',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
        {
          userId: 'usr-daniel',
          userName: 'Daniel Brooks',
          userRole: 'Manufacturing Reviewer',
          department: 'Manufacturing',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
        {
          userId: 'usr-emily',
          userName: 'Emily Carter',
          userRole: 'Regulatory Affairs Reviewer',
          department: 'Regulatory Affairs',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-42-1',
          label: 'Workflow Created',
          detail: 'Parallel review cycle initiated for SOP-0042 Version 04 (all 3 mandatory reviewers required).',
          timestamp: '2026-12-17 16:00 UTC',
          actorName: 'Alex Morgan',
          kind: 'created',
        },
        {
          id: 'tl-42-2',
          label: 'Reviewers Assigned',
          detail: 'Assigned Sarah Mitchell (QA), Daniel Brooks (Manufacturing), and Emily Carter (Regulatory Affairs).',
          timestamp: '2026-12-17 16:00 UTC',
          actorName: 'Alex Morgan',
          kind: 'assigned',
        },
        {
          id: 'tl-42-3',
          label: 'Parallel Review Started',
          detail: 'Simultaneous review window opened for all three departments. Final approval locked until 3/3 complete.',
          timestamp: '2026-12-17 16:01 UTC',
          actorName: 'System',
          kind: 'started',
        },
      ],
    },
    {
      id: 'WF-2026-063',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      type: 'Hybrid',
      approvalRule: 'all_must_approve',
      status: 'Awaiting Final Approval',
      initiatedById: 'usr-james',
      initiatedByName: 'James Wilson',
      initiatedAt: '2026-12-15 09:30 UTC',
      dueDate: '2026-12-22',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Approved',
          decidedAt: '2026-12-16 14:18 UTC',
          comment: 'Verified alignment with sterile fill-finish batch review checklist.',
          signatureId: 'SIG-2026-0081',
          isMandatory: true,
        },
        {
          userId: 'usr-daniel',
          userName: 'Daniel Brooks',
          userRole: 'Manufacturing Reviewer',
          department: 'Manufacturing',
          order: 1,
          decision: 'Approved',
          decidedAt: '2026-12-17 09:42 UTC',
          comment: 'Confirmed reconciliation steps match Suite B operations.',
          signatureId: 'SIG-2026-0082',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-63-1',
          label: 'Workflow Created',
          detail: 'Hybrid workflow initiated for SOP-0063 Version 01.',
          timestamp: '2026-12-15 09:30 UTC',
          actorName: 'James Wilson',
          kind: 'created',
        },
        {
          id: 'tl-63-2',
          label: 'Sarah Mitchell Approved',
          detail: 'Electronic signature SIG-2026-0081 recorded.',
          timestamp: '2026-12-16 14:18 UTC',
          actorName: 'Sarah Mitchell',
          kind: 'approved',
        },
        {
          id: 'tl-63-3',
          label: 'Daniel Brooks Approved',
          detail: 'Electronic signature SIG-2026-0082 recorded.',
          timestamp: '2026-12-17 09:42 UTC',
          actorName: 'Daniel Brooks',
          kind: 'approved',
        },
        {
          id: 'tl-63-4',
          label: 'All Required Approvals Completed',
          detail: 'Routed to Alex Morgan (Quality Assurance Manager) for final release.',
          timestamp: '2026-12-17 09:42 UTC',
          actorName: 'System',
          kind: 'ready',
        },
      ],
    },
    {
      id: 'WF-2026-018',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      type: 'Parallel',
      approvalRule: 'all_must_approve',
      status: 'In Progress',
      initiatedById: 'usr-sarah',
      initiatedByName: 'Sarah Mitchell',
      initiatedAt: '2026-12-16 08:45 UTC',
      dueDate: '2026-12-23',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Approved',
          decidedAt: '2026-12-17 16:05 UTC',
          comment: 'Dual-temperature incubation sequence verified against QC Microbiology SOP.',
          signatureId: 'SIG-2026-0083',
          isMandatory: true,
        },
        {
          userId: 'usr-daniel',
          userName: 'Daniel Brooks',
          userRole: 'Manufacturing Reviewer',
          department: 'Manufacturing',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
        {
          userId: 'usr-emily',
          userName: 'Emily Carter',
          userRole: 'Regulatory Affairs Reviewer',
          department: 'Regulatory Affairs',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-18-1',
          label: 'Workflow Created',
          detail: 'Parallel workflow initiated for SOP-0018 Version 03.',
          timestamp: '2026-12-16 08:45 UTC',
          actorName: 'Sarah Mitchell',
          kind: 'created',
        },
        {
          id: 'tl-18-2',
          label: 'Sarah Mitchell Approved',
          detail: 'Electronic signature SIG-2026-0083 recorded. Awaiting Manufacturing and Regulatory Affairs.',
          timestamp: '2026-12-17 16:05 UTC',
          actorName: 'Sarah Mitchell',
          kind: 'approved',
        },
      ],
    },
    {
      id: 'WF-2026-104',
      documentId: 'SOP-0104',
      documentTitle: 'Change Control Procedure',
      documentVersion: '02',
      type: 'Sequential',
      approvalRule: 'all_must_approve',
      status: 'In Progress',
      initiatedById: 'usr-emily',
      initiatedByName: 'Emily Carter',
      initiatedAt: '2026-12-15 10:00 UTC',
      dueDate: '2026-12-26',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
        {
          userId: 'usr-daniel',
          userName: 'Daniel Brooks',
          userRole: 'Manufacturing Reviewer',
          department: 'Manufacturing',
          order: 2,
          decision: 'Pending',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-104-1',
          label: 'Workflow Created',
          detail: 'Sequential review initiated for SOP-0104 Version 02 (Stage 1: Sarah Mitchell, Stage 2: Daniel Brooks).',
          timestamp: '2026-12-15 10:00 UTC',
          actorName: 'Emily Carter',
          kind: 'created',
        },
      ],
    },
    {
      id: 'WF-2026-131',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      type: 'Parallel',
      approvalRule: 'all_must_approve',
      status: 'Rejected',
      initiatedById: 'usr-james',
      initiatedByName: 'James Wilson',
      initiatedAt: '2026-12-14 09:00 UTC',
      dueDate: '2026-12-21',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      rejectionReason: 'Section 4 must define reduced-testing supplier qualification criteria per ICH Q7 before approval.',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Pending',
          isMandatory: true,
        },
        {
          userId: 'usr-emily',
          userName: 'Emily Carter',
          userRole: 'Regulatory Affairs Reviewer',
          department: 'Regulatory Affairs',
          order: 1,
          decision: 'Rejected',
          decidedAt: '2026-12-16 11:30 UTC',
          comment: 'Section 4 must define reduced-testing supplier qualification criteria per ICH Q7 before approval.',
          signatureId: 'SIG-2026-0079',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-131-1',
          label: 'Workflow Created',
          detail: 'Parallel review initiated for SOP-0131 Version 01.',
          timestamp: '2026-12-14 09:00 UTC',
          actorName: 'James Wilson',
          kind: 'created',
        },
        {
          id: 'tl-131-2',
          label: 'Rejected by Emily Carter',
          detail: 'Workflow halted. Final approval blocked pending document revision.',
          timestamp: '2026-12-16 11:30 UTC',
          actorName: 'Emily Carter',
          kind: 'rejected',
        },
      ],
    },
    {
      id: 'WF-2026-009',
      documentId: 'POL-0009',
      documentTitle: 'Data Integrity Policy',
      documentVersion: '05',
      type: 'Parallel',
      approvalRule: 'all_must_approve',
      status: 'Completed',
      initiatedById: 'usr-alex',
      initiatedByName: 'Alex Morgan',
      initiatedAt: '2026-10-12 14:00 UTC',
      dueDate: '2026-10-15',
      finalApproverId: 'usr-alex',
      finalApproverName: 'Alex Morgan',
      finalApproverRole: 'Quality Assurance Manager',
      finalApprovedAt: '2026-10-14 16:00 UTC',
      finalSignatureId: 'SIG-2026-0064',
      reviewers: [
        {
          userId: 'usr-sarah',
          userName: 'Sarah Mitchell',
          userRole: 'Quality Reviewer',
          department: 'Quality Assurance',
          order: 1,
          decision: 'Approved',
          decidedAt: '2026-10-13 10:15 UTC',
          isMandatory: true,
        },
        {
          userId: 'usr-emily',
          userName: 'Emily Carter',
          userRole: 'Regulatory Affairs Reviewer',
          department: 'Regulatory Affairs',
          order: 1,
          decision: 'Approved',
          decidedAt: '2026-10-14 09:30 UTC',
          isMandatory: true,
        },
      ],
      timeline: [
        {
          id: 'tl-09-1',
          label: 'Workflow Created',
          detail: 'Parallel review initiated for POL-0009 Version 05.',
          timestamp: '2026-10-12 14:00 UTC',
          actorName: 'Alex Morgan',
          kind: 'created',
        },
        {
          id: 'tl-09-2',
          label: 'All Required Approvals Completed',
          detail: 'Quality Assurance and Regulatory Affairs approvals completed.',
          timestamp: '2026-10-14 09:30 UTC',
          actorName: 'System',
          kind: 'ready',
        },
        {
          id: 'tl-09-3',
          label: 'Document Released as Effective',
          detail: 'Final approval completed by Alex Morgan (SIG-2026-0064).',
          timestamp: '2026-10-14 16:00 UTC',
          actorName: 'Alex Morgan',
          kind: 'finalized',
        },
      ],
    },
  ];
}

export function createInitialAuditEvents(): AuditEvent[] {
  const raw: Omit<AuditEvent, 'illustrativeHash'>[] = [
    {
      id: 'AUD-1032',
      timestamp: '2026-12-19 08:42 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Login Successful',
      reason: 'Interactive workspace session opened.',
      source: 'Access Control',
    },
    {
      id: 'AUD-1031',
      timestamp: '2026-12-19 08:15 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Document Viewed',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      workflowId: 'WF-2026-042',
      reason: 'Opened controlled SOP for parallel technical review.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1030',
      timestamp: '2026-12-18 16:05 UTC',
      userId: 'usr-james',
      userName: 'James Wilson',
      userRole: 'Document Controller',
      action: 'Document Saved',
      documentId: 'WI-0081',
      documentTitle: 'Laboratory Sample Handling',
      documentVersion: '02',
      previousValue: 'Register: controlled laboratory register',
      newValue: 'Register: validated LIMS barcode register',
      reason: 'Aligned draft work instruction with updated LIMS sample accessioning flow.',
      source: 'Word Editor',
    },
    {
      id: 'AUD-1029',
      timestamp: '2026-12-18 14:25 UTC',
      userId: 'usr-daniel',
      userName: 'Daniel Brooks',
      userRole: 'Manufacturing Reviewer',
      action: 'Comment Added',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      workflowId: 'WF-2026-042',
      newValue: 'Suggested adding spray-ball rotation verification to electronic CIP printout checklist.',
      reason: 'Reviewer feedback during active parallel review.',
      source: 'Word Editor',
    },
    {
      id: 'AUD-1028',
      timestamp: '2026-12-18 10:12 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Comment Added',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      workflowId: 'WF-2026-042',
      newValue: 'Confirmed inline TOC <= 500 ppb matches SPEC-0014 and CV-2026-011.',
      reason: 'Quality verification note.',
      source: 'Word Editor',
    },
    {
      id: 'AUD-1027',
      timestamp: '2026-12-17 16:05 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Approval Granted',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      workflowId: 'WF-2026-018',
      previousValue: 'Reviewer Decision: Pending',
      newValue: 'Reviewer Decision: Approved (SIG-2026-0083)',
      reason: 'Dual-temperature incubation sequence verified against QC Microbiology SOP.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1026',
      timestamp: '2026-12-17 16:05 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Electronic Signature Applied',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      workflowId: 'WF-2026-018',
      newValue: 'Signature SIG-2026-0083 — I have reviewed this document and approve its content.',
      reason: 'Simulated electronic signature confirmation for workflow WF-2026-018.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1025',
      timestamp: '2026-12-17 16:01 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Review Started',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      workflowId: 'WF-2026-042',
      previousValue: 'Status: Draft',
      newValue: 'Status: Under Review (Parallel — 3 Mandatory Reviewers)',
      reason: 'Initiated cross-functional parallel approval workflow.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1024',
      timestamp: '2026-12-17 16:00 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Reviewer Assigned',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      workflowId: 'WF-2026-042',
      newValue: 'Sarah Mitchell (QA), Daniel Brooks (Mfg), Emily Carter (Reg Affairs)',
      reason: 'Mandatory parallel review assignment prior to QA Manager final release.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1023',
      timestamp: '2026-12-17 15:40 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Version Created',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      previousValue: 'Version 03 (Effective)',
      newValue: 'Version 04 (Under Review)',
      reason: 'Incorporated 72h clean hold validation CV-2026-011 and inline TOC limit <= 500 ppb.',
      source: 'Word Editor',
    },
    {
      id: 'AUD-1022',
      timestamp: '2026-12-17 15:28 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Document Edited',
      documentId: 'SOP-0042',
      documentTitle: 'Equipment Cleaning Procedure',
      documentVersion: '04',
      previousValue: 'Review Period: 12 Months',
      newValue: 'Review Period: 6 Months',
      reason: 'Updated following quality review.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1021',
      timestamp: '2026-12-17 09:42 UTC',
      userId: 'usr-daniel',
      userName: 'Daniel Brooks',
      userRole: 'Manufacturing Reviewer',
      action: 'Approval Granted',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      previousValue: 'Reviewer Decision: Pending',
      newValue: 'Reviewer Decision: Approved (SIG-2026-0082)',
      reason: 'Confirmed reconciliation steps match Suite B operations.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1020',
      timestamp: '2026-12-17 09:42 UTC',
      userId: 'usr-daniel',
      userName: 'Daniel Brooks',
      userRole: 'Manufacturing Reviewer',
      action: 'Electronic Signature Applied',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      newValue: 'Signature SIG-2026-0082 applied by Daniel Brooks.',
      reason: 'Electronic approval attestation.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1019',
      timestamp: '2026-12-16 14:18 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Approval Granted',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      previousValue: 'Reviewer Decision: Pending',
      newValue: 'Reviewer Decision: Approved (SIG-2026-0081)',
      reason: 'Verified alignment with sterile fill-finish batch review checklist.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1018',
      timestamp: '2026-12-16 11:30 UTC',
      userId: 'usr-emily',
      userName: 'Emily Carter',
      userRole: 'Regulatory Affairs Reviewer',
      action: 'Approval Rejected',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      workflowId: 'WF-2026-131',
      previousValue: 'Workflow Status: In Progress',
      newValue: 'Workflow Status: Rejected',
      reason: 'Section 4 must define reduced-testing supplier qualification criteria per ICH Q7 before approval.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1017',
      timestamp: '2026-12-16 11:30 UTC',
      userId: 'usr-emily',
      userName: 'Emily Carter',
      userRole: 'Regulatory Affairs Reviewer',
      action: 'Electronic Signature Applied',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      workflowId: 'WF-2026-131',
      newValue: 'Signature SIG-2026-0079 — Rejection recorded.',
      reason: 'Formal rejection signature.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1016',
      timestamp: '2026-12-16 08:45 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Review Started',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      workflowId: 'WF-2026-018',
      previousValue: 'Status: Draft',
      newValue: 'Status: Under Review',
      reason: 'Annex 1 environmental monitoring update submitted for parallel review.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1015',
      timestamp: '2026-12-15 17:12 UTC',
      userId: 'usr-priya',
      userName: 'Priya Nair',
      userRole: 'Read-Only User',
      action: 'Login Failed',
      reason: 'Simulated invalid credential entry during demo security audit test.',
      source: 'Access Control',
    },
    {
      id: 'AUD-1014',
      timestamp: '2026-12-15 11:30 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Version Created',
      documentId: 'SOP-0018',
      documentTitle: 'Environmental Monitoring Procedure',
      documentVersion: '03',
      previousValue: 'Version 02',
      newValue: 'Version 03',
      reason: 'Added continuous Grade A monitoring and glove-print RODAC sampling.',
      source: 'Word Editor',
    },
    {
      id: 'AUD-1013',
      timestamp: '2026-12-15 10:00 UTC',
      userId: 'usr-emily',
      userName: 'Emily Carter',
      userRole: 'Regulatory Affairs Reviewer',
      action: 'Review Started',
      documentId: 'SOP-0104',
      documentTitle: 'Change Control Procedure',
      documentVersion: '02',
      workflowId: 'WF-2026-104',
      previousValue: 'Status: Draft',
      newValue: 'Status: Under Review (Sequential)',
      reason: 'Sequential review initiated for regulatory screening update.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1012',
      timestamp: '2026-12-15 09:30 UTC',
      userId: 'usr-james',
      userName: 'James Wilson',
      userRole: 'Document Controller',
      action: 'Review Started',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      workflowId: 'WF-2026-063',
      previousValue: 'Status: Draft',
      newValue: 'Status: Under Review (Hybrid)',
      reason: 'Routed initial BMR review SOP for hybrid approval.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1011',
      timestamp: '2026-12-14 09:00 UTC',
      userId: 'usr-james',
      userName: 'James Wilson',
      userRole: 'Document Controller',
      action: 'Reviewer Assigned',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      workflowId: 'WF-2026-131',
      newValue: 'Sarah Mitchell (QA), Emily Carter (Reg Affairs)',
      reason: 'Assigned cross-functional reviewers for initial SOP release.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1010',
      timestamp: '2026-12-12 09:20 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Document Created',
      documentId: 'PROTOCOL-0044',
      documentTitle: 'Bioreactor Cleaning Validation Master Protocol',
      documentVersion: '01',
      newValue: 'Draft Version 01 created from Validation Protocol template.',
      reason: 'New cleaning validation protocol initiated for 2,000L bioreactor suite.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1009',
      timestamp: '2026-12-10 10:00 UTC',
      userId: 'usr-daniel',
      userName: 'Daniel Brooks',
      userRole: 'Manufacturing Reviewer',
      action: 'Document Created',
      documentId: 'FRM-0031',
      documentTitle: 'Equipment Calibration Record',
      documentVersion: '01',
      newValue: 'Draft Version 01 created.',
      reason: 'Standardized calibration record template for Suite B metrology.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1008',
      timestamp: '2026-12-08 14:05 UTC',
      userId: 'usr-olivia',
      userName: 'Olivia Bennett',
      userRole: 'System Administrator',
      action: 'Permission Changed',
      previousValue: 'Regulatory Affairs Reviewer: export_audit_records = false',
      newValue: 'Regulatory Affairs Reviewer: export_audit_records = true',
      reason: 'Enabled inspection-readiness CSV export for Regulatory Affairs team.',
      source: 'Access Control',
    },
    {
      id: 'AUD-1007',
      timestamp: '2026-12-05 11:20 UTC',
      userId: 'usr-olivia',
      userName: 'Olivia Bennett',
      userRole: 'System Administrator',
      action: 'User Created',
      newValue: 'Priya Nair (QC Analytical Lab — Read-Only User)',
      reason: 'Onboarding access provisioning for new QC Analytical Associate.',
      source: 'Access Control',
    },
    {
      id: 'AUD-1006',
      timestamp: '2026-12-02 10:40 UTC',
      userId: 'usr-james',
      userName: 'James Wilson',
      userRole: 'Document Controller',
      action: 'Document Created',
      documentId: 'SOP-0131',
      documentTitle: 'Raw Material Sampling and Quarantine Procedure',
      documentVersion: '01',
      newValue: 'Draft Version 01 created.',
      reason: 'New incoming warehouse sampling SOP requested by Quality Control.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1005',
      timestamp: '2026-11-28 11:00 UTC',
      userId: 'usr-sarah',
      userName: 'Sarah Mitchell',
      userRole: 'Quality Reviewer',
      action: 'Document Created',
      documentId: 'SOP-0063',
      documentTitle: 'Batch Manufacturing Record Review',
      documentVersion: '01',
      newValue: 'Draft Version 01 created.',
      reason: 'Formalized independent batch record verification steps.',
      source: 'Web Workspace',
    },
    {
      id: 'AUD-1004',
      timestamp: '2026-10-15 00:05 UTC',
      userId: 'usr-james',
      userName: 'James Wilson',
      userRole: 'Document Controller',
      action: 'Document Archived',
      documentId: 'POL-0009',
      documentTitle: 'Data Integrity Policy',
      documentVersion: '04',
      previousValue: 'Status: Effective',
      newValue: 'Status: Archived (Superseded by Version 05)',
      reason: 'Automatic archival upon effective release of Version 05.',
      source: 'System Demo',
    },
    {
      id: 'AUD-1003',
      timestamp: '2026-10-14 16:00 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Document Released',
      documentId: 'POL-0009',
      documentTitle: 'Data Integrity Policy',
      documentVersion: '05',
      workflowId: 'WF-2026-009',
      previousValue: 'Status: Awaiting Approval',
      newValue: 'Status: Effective',
      reason: 'All mandatory approvals completed and final quality release signature applied.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1002',
      timestamp: '2026-10-14 16:00 UTC',
      userId: 'usr-alex',
      userName: 'Alex Morgan',
      userRole: 'Quality Assurance Manager',
      action: 'Electronic Signature Applied',
      documentId: 'POL-0009',
      documentTitle: 'Data Integrity Policy',
      documentVersion: '05',
      workflowId: 'WF-2026-009',
      newValue: 'Signature SIG-2026-0064 — Final quality release approval.',
      reason: 'Final approval attestation.',
      source: 'Approval Engine',
    },
    {
      id: 'AUD-1001',
      timestamp: '2026-09-30 16:40 UTC',
      userId: 'usr-daniel',
      userName: 'Daniel Brooks',
      userRole: 'Manufacturing Reviewer',
      action: 'Document Released',
      documentId: 'BMR-0115',
      documentTitle: 'Sterile Fill-Finish Vial Batch Record (10 mL)',
      documentVersion: '03',
      previousValue: 'Status: Awaiting Approval',
      newValue: 'Status: Effective',
      reason: 'Released for commercial aseptic production following PUPSIT update.',
      source: 'Approval Engine',
    },
  ];

  return raw.map((ev, index) => ({
    ...ev,
    illustrativeHash: `DEMO-HASH-${(0x98a1f0 + (raw.length - index) * 7919).toString(16).toUpperCase()}`,
  }));
}

export function createInitialNotifications(): AppNotification[] {
  return [
    {
      id: 'ntf-1',
      title: 'Parallel Review Active — SOP-0042',
      message: 'SOP-0042 (Equipment Cleaning Procedure, v04) awaits simultaneous approval from 3 reviewers.',
      timestamp: '2026-12-19 08:30 UTC',
      read: false,
      category: 'approval',
      linkTo: '/app/approvals/WF-2026-042',
      priority: 'high',
    },
    {
      id: 'ntf-2',
      title: 'Ready for Final Release — SOP-0063',
      message: 'All mandatory reviewers approved SOP-0063 (Batch Manufacturing Record Review). Awaiting your final QA sign-off.',
      timestamp: '2026-12-17 09:42 UTC',
      read: false,
      category: 'approval',
      linkTo: '/app/approvals/WF-2026-063',
      priority: 'high',
    },
    {
      id: 'ntf-3',
      title: 'Review Date Approaching — SOP-0092',
      message: 'SOP-0092 (Deviation Investigation Procedure) reaches its periodic review date on 2027-01-02.',
      timestamp: '2026-12-18 07:00 UTC',
      read: false,
      category: 'compliance',
      linkTo: '/app/documents/SOP-0092',
      priority: 'normal',
    },
    {
      id: 'ntf-4',
      title: 'Document Expired — SOP-0077',
      message: 'SOP-0077 (Cold Chain Storage and Temperature Excursion Response) passed its periodic review date on 2026-12-01.',
      timestamp: '2026-12-16 08:00 UTC',
      read: false,
      category: 'compliance',
      linkTo: '/app/documents/SOP-0077',
      priority: 'high',
    },
    {
      id: 'ntf-5',
      title: 'Workflow Rejected — SOP-0131',
      message: 'Emily Carter rejected SOP-0131 Version 01 citing missing ICH Q7 reduced-testing criteria.',
      timestamp: '2026-12-16 11:30 UTC',
      read: true,
      category: 'approval',
      linkTo: '/app/approvals/WF-2026-131',
      priority: 'normal',
    },
    {
      id: 'ntf-6',
      title: 'New Version Created — SOP-0042 v04',
      message: 'Alex Morgan created Version 04 of Equipment Cleaning Procedure.',
      timestamp: '2026-12-17 15:40 UTC',
      read: true,
      category: 'document',
      linkTo: '/app/documents/SOP-0042',
      priority: 'normal',
    },
  ];
}

export function createInitialSettings(): OrganizationSettings {
  return {
    organizationName: 'Helixor Biopharmaceuticals',
    siteName: 'Basel Sterile Operations — Site 01',
    department: 'Quality Operations',
    timezone: 'UTC (Coordinated Universal Time)',
    dateFormat: 'YYYY-MM-DD',
    defaultWorkflowType: 'Parallel',
    defaultReviewCycleDays: 7,
    requireReauthenticationForSign: true,
    requireRejectionReason: true,
    autoNumberingEnabled: true,
    numberingPrefixes: {
      SOP: 'SOP',
      WI: 'WI',
      POL: 'POL',
      FRM: 'FRM',
      SPEC: 'SPEC',
      PROTOCOL: 'PROTOCOL',
      BMR: 'BMR',
    },
    notifyOnAssignment: true,
    notifyOnApproval: true,
    notifyOnExpirationDays: 30,
    compactTablesByDefault: false,
  };
}
