import { SolutionOverview, integrationOverview } from '@/components/solutions/solution-overview';
import { createPageMetadata } from '@/lib/metadata';

export const metadata = createPageMetadata(integrationOverview, '/integrations');
export default function Page() { return <SolutionOverview kind="integrations" />; }
