import { AuditLog } from '../models/AuditLog.js';
export async function recordAudit({ actor, action, entityType, entityId, metadata = {}, req }) {
  const safeMetadata = JSON.parse(JSON.stringify(metadata, (key, value) => /password|token|secret|qr/i.test(key) ? undefined : value));
  return AuditLog.create({ actor, action, entityType, entityId, metadata: safeMetadata, ipAddress: req?.ip });
}

