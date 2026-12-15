import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('review');
export default function Page() {
  return featurePage('review');
}
