import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('examples');
export default function Page() {
  return featurePage('examples');
}
