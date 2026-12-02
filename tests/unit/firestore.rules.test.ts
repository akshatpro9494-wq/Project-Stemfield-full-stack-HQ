import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Firestore Security Rules Hardening Verification', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rulesText = fs.readFileSync(rulesPath, 'utf-8');

  it('uses rules_version 2 and enforces default deny catch-all', () => {
    assert.match(rulesText, /rules_version\s*=\s*'2'/);
    assert.match(
      rulesText,
      /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/
    );
  });

  it('never contains permissive global allow true or hardcoded personal emails', () => {
    assert.equal(
      /allow\s+(read|write|create|update|delete)\s*:\s*if\s+true\s*;/.test(rulesText),
      false
    );
    assert.equal(/gmail\.com|yahoo\.com|outlook\.com/i.test(rulesText), false);
  });

  it('enforces verified staff authentication and separates create/update/delete', () => {
    assert.match(rulesText, /request\.auth\.token\.email_verified\s*==\s*true/);
    assert.match(rulesText, /isAdmin\(\)/);
    assert.match(rulesText, /isEditorOrAdmin\(\)/);
    assert.equal(/allow\s+write\s*:\s*if\s+is/.test(rulesText), false);
  });

  it('restricts private enquiries, applications, auditLogs, and staff collections', () => {
    assert.match(
      rulesText,
      /match\s+\/enquiries\/\{enquiryId\}[\s\S]*allow\s+get:\s*if\s+isValidId\(enquiryId\)\s*&&\s*isAdmin\(\)/
    );
    assert.match(
      rulesText,
      /match\s+\/enquiries\/\{enquiryId\}[\s\S]*allow\s+create:\s*if\s+false;/
    );
    assert.match(
      rulesText,
      /match\s+\/applications\/\{applicationId\}[\s\S]*allow\s+get:\s*if\s+isValidId\(applicationId\)\s*&&\s*isAdmin\(\)/
    );
    assert.match(
      rulesText,
      /match\s+\/auditLogs\/\{logId\}[\s\S]*allow\s+create,\s*update,\s*delete:\s*if\s+false;/
    );
    assert.match(
      rulesText,
      /match\s+\/staff\/\{uid\}[\s\S]*allow\s+delete:\s*if\s+false;/
    );
  });

  it('validates published content visibility and field allowlists', () => {
    assert.match(rulesText, /status\s*==\s*'published'/);
    assert.match(rulesText, /hasOnly\(/);
  });
});
