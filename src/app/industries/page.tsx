import { SolutionOverview, industryOverview } from '@/components/solutions/solution-overview';
import { createPageMetadata } from '@/lib/metadata';

export const metadata = createPageMetadata(industryOverview, '/industries');
export default function Page() { return <SolutionOverview kind="industries" />; }
