import { JobScreen } from '@/components/JobScreen';
import { withJob } from '@/components/withOrder';

/** The way back to the customer, until the order is closed. */
export default withJob('deliver', JobScreen);
