import { useState } from 'react';
import { Alert, Button } from '../../components/ui/Primitives';

export function LocalWorkflowDemo({ kind }: { kind: 'enquiry' | 'application' }) {
  const [complete, setComplete] = useState(false);
  return (
    <div className="space-y-4">
      <Alert variant="info" title="Public Concept — Local Walkthrough">
        <p>This example uses fictional data only. No personal information is requested, transmitted or stored. It is not a live submission.</p>
      </Alert>
      <dl className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] p-4 space-y-2">
        <dt className="text-sm font-semibold">Sample {kind === 'enquiry' ? 'institution' : 'candidate'}</dt>
        <dd>{kind === 'enquiry' ? 'Example Academy — STEM lab enquiry' : 'Example Candidate — STEM educator application'}</dd>
        <dt className="text-sm font-semibold">Sample email</dt>
        <dd>demo@example.invalid</dd>
      </dl>
      <Button type="button" onClick={() => setComplete(!complete)}>{complete ? 'Reset walkthrough' : 'Preview example receipt'}</Button>
      {complete && <div role="status"><Alert variant="success" title="Fictional Receipt Preview"><p>DEMO-LOCAL-{kind === 'enquiry' ? 'ENQ' : 'APP'} — example only. No record was created and nothing was sent to Stemfield.</p></Alert></div>}
    </div>
  );
}
