import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('report');
export default function Page() {
  return featurePage('report');
}
