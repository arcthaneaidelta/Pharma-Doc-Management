import type { DocumentType } from '../types/dms';

export interface DocumentTemplate {
  id: string;
  name: string;
  docType: DocumentType;
  description: string;
  html: string;
  plainText: string;
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'tpl-sop',
    name: 'Standard Operating Procedure (SOP)',
    docType: 'SOP',
    description: 'GMP-structured procedure with purpose, scope, responsibilities, step-by-step operations, and references.',
    html: `<h1>1. Purpose</h1>
<p>This Standard Operating Procedure establishes the controlled, reproducible steps required to execute GMP-regulated operations at Helixor Biopharmaceuticals in accordance with internal Quality Management System standards.</p>
<h1>2. Scope</h1>
<p>Applies to all qualified personnel within Manufacturing Operations, Quality Assurance, and Quality Control laboratories operating in Grade C and Grade D classified production zones.</p>
<h1>3. Responsibilities</h1>
<ul>
  <li><strong>Area Operators:</strong> Execute documented procedural steps, record contemporaneous entries in equipment logbooks, and report any deviations immediately.</li>
  <li><strong>Manufacturing Supervisor:</strong> Verify line clearance, review completed forms for completeness, and ensure personnel hold current training qualification.</li>
  <li><strong>Quality Assurance:</strong> Review and approve revisions, evaluate deviations, and verify ongoing compliance during periodic self-inspections.</li>
</ul>
<h1>4. Procedure</h1>
<ol>
  <li>Confirm that the equipment calibration status label is current and within its authorized validity window.</li>
  <li>Verify environmental monitoring readings (differential pressure, temperature, and relative humidity) fall within established alert limits.</li>
  <li>Perform operational steps sequentially as defined in the master batch instructions and record critical process parameters contemporaneously.</li>
  <li>Upon completion, apply the appropriate status identification tag and obtain second-person verification where designated.</li>
</ol>
<table>
  <thead>
    <tr><th>Control Parameter</th><th>Acceptance Criteria</th><th>Verification Frequency</th></tr>
  </thead>
  <tbody>
    <tr><td>Room Differential Pressure</td><td>&ge; 15 Pa cascade to adjacent lower grade</td><td>Prior to operation &amp; every 4 hours</td></tr>
    <tr><td>Equipment Calibration Status</td><td>Current tag within expiration date</td><td>Before each batch execution</td></tr>
    <tr><td>Logbook Attribution</td><td>Signed and dated contemporaneously</td><td>Each critical procedural step</td></tr>
  </tbody>
</table>
<h1>5. References</h1>
<ul>
  <li>POL-0009 — Data Integrity Policy</li>
  <li>SOP-0092 — Deviation Investigation Procedure</li>
  <li>SOP-0104 — Change Control Procedure</li>
</ul>`,
    plainText: `1. Purpose
This Standard Operating Procedure establishes the controlled, reproducible steps required to execute GMP-regulated operations at Helixor Biopharmaceuticals in accordance with internal Quality Management System standards.

2. Scope
Applies to all qualified personnel within Manufacturing Operations, Quality Assurance, and Quality Control laboratories operating in Grade C and Grade D classified production zones.

3. Responsibilities
- Area Operators: Execute documented procedural steps, record contemporaneous entries in equipment logbooks, and report any deviations immediately.
- Manufacturing Supervisor: Verify line clearance, review completed forms for completeness, and ensure personnel hold current training qualification.
- Quality Assurance: Review and approve revisions, evaluate deviations, and verify ongoing compliance during periodic self-inspections.

4. Procedure
1. Confirm that the equipment calibration status label is current and within its authorized validity window.
2. Verify environmental monitoring readings (differential pressure, temperature, and relative humidity) fall within established alert limits.
3. Perform operational steps sequentially as defined in the master batch instructions and record critical process parameters contemporaneously.
4. Upon completion, apply the appropriate status identification tag and obtain second-person verification where designated.

5. References
- POL-0009 — Data Integrity Policy
- SOP-0092 — Deviation Investigation Procedure
- SOP-0104 — Change Control Procedure`,
  },
  {
    id: 'tpl-wi',
    name: 'Work Instruction (WI)',
    docType: 'WI',
    description: 'Task-focused operational guide with safety prerequisites, step sequence, and acceptance criteria.',
    html: `<h1>1. Objective</h1>
<p>Provide detailed task-level instructions for executing controlled analytical or floor-level operations with consistent repeatability.</p>
<h1>2. Safety &amp; Gowning Prerequisites</h1>
<ul>
  <li>Don approved nitrile gloves, safety eyewear, and area-specific cleanroom garments prior to entering the workstation.</li>
  <li>Inspect all consumables for intact sterile seals and verify lot expiration dates.</li>
</ul>
<h1>3. Step-by-Step Instructions</h1>
<ol>
  <li>Prepare the workstation using 70% sterile isopropyl alcohol (IPA) and allow a minimum 3-minute contact time.</li>
  <li>Verify sample container labels against the LIMS requisition sheet (lot number, sample ID, storage condition).</li>
  <li>Execute the prescribed handling sequence and immediately seal containers to prevent environmental contamination.</li>
  <li>Log completion timestamp and operator identifier in the controlled task log.</li>
</ol>
<h1>4. Troubleshooting &amp; Escalation</h1>
<p>Any labeling discrepancy, broken seal, or temperature excursion must be quarantined immediately and escalated to the QC Supervisor under SOP-0092.</p>`,
    plainText: `1. Objective
Provide detailed task-level instructions for executing controlled analytical or floor-level operations with consistent repeatability.

2. Safety & Gowning Prerequisites
- Don approved nitrile gloves, safety eyewear, and area-specific cleanroom garments prior to entering the workstation.
- Inspect all consumables for intact sterile seals and verify lot expiration dates.

3. Step-by-Step Instructions
1. Prepare the workstation using 70% sterile isopropyl alcohol (IPA) and allow a minimum 3-minute contact time.
2. Verify sample container labels against the LIMS requisition sheet (lot number, sample ID, storage condition).
3. Execute the prescribed handling sequence and immediately seal containers to prevent environmental contamination.
4. Log completion timestamp and operator identifier in the controlled task log.

4. Troubleshooting & Escalation
Any labeling discrepancy, broken seal, or temperature excursion must be quarantined immediately and escalated to the QC Supervisor under SOP-0092.`,
  },
  {
    id: 'tpl-pol',
    name: 'Quality Policy (POL)',
    docType: 'POL',
    description: 'Executive governance policy outlining organizational commitments, accountability, and review cycles.',
    html: `<h1>1. Policy Statement</h1>
<p>Helixor Biopharmaceuticals is committed to maintaining rigorous quality governance across all pharmaceutical development, manufacturing, testing, and distribution activities.</p>
<h1>2. Governance Principles</h1>
<ul>
  <li><strong>Data Integrity (ALCOA+):</strong> All regulated records shall be Attributable, Legible, Contemporaneous, Original, Accurate, Complete, Consistent, Enduring, and Available.</li>
  <li><strong>Independent Quality Oversight:</strong> Quality Assurance maintains independent authority to approve or reject procedures, specifications, and product lots.</li>
  <li><strong>Documented Change Management:</strong> Planned modifications affecting GMP systems require formal impact assessment prior to implementation.</li>
</ul>
<h1>3. Roles &amp; Governance</h1>
<p>Executive leadership, Quality Assurance, Regulatory Affairs, and operational department heads share accountability for implementing and reviewing this policy on an annual cycle.</p>
<h1>4. Periodic Review</h1>
<p>This policy is reviewed every 12 months or earlier upon significant regulatory updates or organizational restructuring.</p>`,
    plainText: `1. Policy Statement
Helixor Biopharmaceuticals is committed to maintaining rigorous quality governance across all pharmaceutical development, manufacturing, testing, and distribution activities.

2. Governance Principles
- Data Integrity (ALCOA+): All regulated records shall be Attributable, Legible, Contemporaneous, Original, Accurate, Complete, Consistent, Enduring, and Available.
- Independent Quality Oversight: Quality Assurance maintains independent authority to approve or reject procedures, specifications, and product lots.
- Documented Change Management: Planned modifications affecting GMP systems require formal impact assessment prior to implementation.

3. Roles & Governance
Executive leadership, Quality Assurance, Regulatory Affairs, and operational department heads share accountability for implementing and reviewing this policy on an annual cycle.

4. Periodic Review
This policy is reviewed every 12 months or earlier upon significant regulatory updates or organizational restructuring.`,
  },
  {
    id: 'tpl-protocol',
    name: 'Validation Protocol (PROTOCOL)',
    docType: 'PROTOCOL',
    description: 'Qualification and validation protocol structure with test matrix, acceptance limits, and deviation rules.',
    html: `<h1>1. Protocol Objective</h1>
<p>Define the qualification methodology, test scripts, and pre-established acceptance criteria required to verify that GMP equipment or processes consistently perform within validated specifications.</p>
<h1>2. System Description &amp; Scope</h1>
<p>Covers equipment installation verification, operational parameter testing, and three consecutive performance qualification runs under worst-case manufacturing load configurations.</p>
<h1>3. Pre-Execution Prerequisites</h1>
<ul>
  <li>All critical measuring instruments hold NIST-traceable calibration certificates valid throughout the study.</li>
  <li>Protocol pre-execution approval signatures have been completed by Engineering, Validation, and Quality Assurance.</li>
</ul>
<h1>4. Qualification Test Matrix</h1>
<table>
  <thead>
    <tr><th>Test ID</th><th>Verification Attribute</th><th>Acceptance Criterion</th></tr>
  </thead>
  <tbody>
    <tr><td>PQ-01</td><td>Temperature Distribution Uniformity</td><td>All 16 thermocouple probes within &plusmn;0.5&deg;C of setpoint</td></tr>
    <tr><td>PQ-02</td><td>Hold Time Verification</td><td>Continuous hold &ge; 30.0 minutes without alarm</td></tr>
    <tr><td>PQ-03</td><td>Biological Indicator Recovery</td><td>Zero growth across all challenge locations after 7-day incubation</td></tr>
  </tbody>
</table>
<h1>5. Deviation Handling</h1>
<p>Any test execution failure requires immediate entry of a protocol discrepancy, root cause evaluation, and formal QA disposition prior to final report issuance.</p>`,
    plainText: `1. Protocol Objective
Define the qualification methodology, test scripts, and pre-established acceptance criteria required to verify that GMP equipment or processes consistently perform within validated specifications.

2. System Description & Scope
Covers equipment installation verification, operational parameter testing, and three consecutive performance qualification runs under worst-case manufacturing load configurations.

3. Pre-Execution Prerequisites
- All critical measuring instruments hold NIST-traceable calibration certificates valid throughout the study.
- Protocol pre-execution approval signatures have been completed by Engineering, Validation, and Quality Assurance.

4. Qualification Test Matrix
- PQ-01: Temperature Distribution Uniformity — All 16 thermocouple probes within +/-0.5 C of setpoint
- PQ-02: Hold Time Verification — Continuous hold >= 30.0 minutes without alarm
- PQ-03: Biological Indicator Recovery — Zero growth across all challenge locations after 7-day incubation

5. Deviation Handling
Any test execution failure requires immediate entry of a protocol discrepancy, root cause evaluation, and formal QA disposition prior to final report issuance.`,
  },
];

export function htmlToPlainText(html: string): string {
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const blocks: string[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.replace(/\s+/g, ' ').trim();
        if (text) blocks.push(text);
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();
        if (['h1', 'h2', 'h3', 'p', 'li', 'tr'].includes(tag)) {
          const text = el.textContent?.replace(/\s+/g, ' ').trim();
          if (text) {
            if (tag === 'li') blocks.push(`- ${text}`);
            else blocks.push(text);
          }
          return;
        }
        el.childNodes.forEach(walk);
      }
    };
    walk(doc.body);
    return blocks.join('\n\n');
  }
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
