import { JobScreen } from '@/components/JobScreen';
import { withJob } from '@/components/withOrder';

/** From accepting the order until the car is ready to go back. */
export default withJob('active', JobScreen);
