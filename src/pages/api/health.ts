import { NextApiRequest, NextApiResponse } from 'next';
import { AuditService } from '@/lib/services/audit-service';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const auditService = AuditService.getInstance();
  const designSystem = auditService.getDefaultDesignSystem();

  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    providers: {
      claude: !!process.env.ANTHROPIC_API_KEY,
      openai: !!process.env.OPENAI_API_KEY
    },
    designSystem // Incluimos el sistema de diseño basado en tokens.json
  };

  res.status(200).json(health);
}